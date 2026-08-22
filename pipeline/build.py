"""
WCAD public-data brief — reproducible ingestion pipeline.

Reads the raw public sources in data/raw, loads them into a DuckDB database
(data/wcad.duckdb), runs SQL transformations + reconciliation assertions, and
exports small JSON artifacts for the static frontend into public/data.

Run:  python pipeline/build.py            (from the dashboard/ directory)
"""
from __future__ import annotations

import csv
import html as htmllib
import json
import re
import sys
from datetime import date, datetime, timezone
from pathlib import Path

import duckdb
import openpyxl
import pdfplumber

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
SQL_DIR = ROOT / "pipeline" / "sql"
SOURCES = ROOT / "pipeline" / "sources"
STAGING = ROOT / "data" / "staging"
OUT = ROOT / "public" / "data"
DB_PATH = ROOT / "data" / "wcad.duckdb"

RETRIEVED = "2026-08-21"  # date the raw files in data/raw were downloaded

SOURCE_REGISTRY = [
    {
        "id": "annual_report_2025",
        "title": "WCAD 2025 Annual Report",
        "url": "https://www.wcad.org/wp-content/uploads/2025/11/Annual-Report-2025.pdf",
        "local": "data/raw/Annual-Report-2025.pdf",
        "retrieved": RETRIEVED,
        "method": "Manual transcription (pipeline/sources/annual_report_2025_protests.csv), verified against pdfplumber text extraction of the cited pages.",
    },
    {
        "id": "certified_values_workbook",
        "title": "WCAD Certified Values 1999–2026 workbook",
        "url": "https://www.wcad.org/wp-content/uploads/2026/07/Certified-Values-1999-2026.xlsx",
        "local": "data/raw/Certified-Values-1999-2026.xlsx",
        "retrieved": RETRIEVED,
        "method": "Parsed programmatically with openpyxl; one sheet per year, one row per school district.",
    },
    {
        "id": "wcad_historical",
        "title": "WCAD historical data page and certified rolls",
        "url": "https://www.wcad.org/historical-data/",
        "retrieved": RETRIEVED,
        "method": "Context only; the certified-values workbook is linked from this page.",
    },
    {
        "id": "wcad_data_downloads",
        "title": "WCAD data downloads and file layouts",
        "url": "https://www.wcad.org/data-downloads/",
        "extra_urls": [
            "https://documents.wcad.org/DataDownloads/PropertyDataExportFileLayout.pdf",
            "https://documents.wcad.org/DataDownloads/CertifiedSupplementRollFileLayout.pdf",
        ],
        "retrieved": RETRIEVED,
        "method": "Documentation only (stored in data/raw). The full parcel-level export was not downloaded; aggregate workbook answers the trend question.",
    },
    {
        "id": "comptroller_ratio_2024",
        "title": "Texas Comptroller 2024 Appraisal District Ratio Study — Williamson CAD (246)",
        "url": "https://comptroller.texas.gov/auto-data/PT2/ratio-study/2024/2460000001A.php",
        "local": "data/raw/comptroller-2024-ratio-study-williamson.html",
        "retrieved": RETRIEVED,
        "method": "HTML table parsed programmatically; '*' (not calculated) preserved as null.",
    },
    {
        "id": "sos_board_duties",
        "title": "Texas SOS Form 2-68: Acknowledgment of Duties of Member of Appraisal District Board of Directors",
        "url": "https://www.sos.state.tx.us/elections/forms/pol-sub/2-68f.pdf",
        "local": "data/raw/sos-2-68f-appraisal-board-duties.pdf",
        "retrieved": RETRIEVED,
        "method": "Read for the scope explainer; not a dataset.",
    },
]

# ---------------------------------------------------------------------------
# 1. Annual report transcription: verify against PDF text
# ---------------------------------------------------------------------------

def verify_transcription() -> list[dict]:
    rows = list(csv.DictReader(open(SOURCES / "annual_report_2025_protests.csv")))
    pages: dict[int, str] = {}
    with pdfplumber.open(RAW / "Annual-Report-2025.pdf") as pdf:
        for r in rows:
            p = int(r["source_page"])
            if p not in pages:
                pages[p] = pdf.pages[p - 1].extract_text() or ""
    problems = []
    for r in rows:
        formatted = f"{int(r['value']):,}"
        if formatted not in pages[int(r["source_page"])]:
            problems.append(f"{r['metric_key']} {r['year']} = {formatted} not found on page {r['source_page']}")
    if problems:
        raise SystemExit("Transcription verification FAILED:\n  " + "\n  ".join(problems))
    print(f"  transcription verified: {len(rows)} values found on cited PDF pages")
    return rows


# ---------------------------------------------------------------------------
# 2. Certified values workbook
# ---------------------------------------------------------------------------

DISTRICT_RE = re.compile(r"^(S[A-Z]{2})\s*-\s*(.+?)\s*$")
SIMPLE_FORMULA_RE = re.compile(r"^=\s*[\d\s\+\-\(\)]+$")
VALUE_COLUMNS = [
    "Number of Properties", "Market", "Taxable",
    "LandHS", "LandNHS", "AgMkt", "TimMkt", "ExemptAgMkt", "ImpHS", "ImpNHS",
    "PersonalValue", "MineralValue", "AutoValue", "HSCapAdj", "CBLCapAdj", "ExemptValue",
    "AgUse", "HSLocal", "HSState", "O65Local", "O65State", "DPLocal", "DPState", "DVTaken", "HB9",
]


def eval_cell(v):
    """Return (numeric value, was_formula). Only trivially safe '=a+b-c' formulas are evaluated."""
    if v is None or v == "":
        return None, False
    if isinstance(v, (int, float)):
        return float(v), False
    s = str(v).strip()
    if s.startswith("="):
        if SIMPLE_FORMULA_RE.match(s):
            expr = s[1:].replace(" ", "")
            # pure digits and + - ( ) only — safe to evaluate
            return float(eval(expr, {"__builtins__": {}}, {})), True  # noqa: S307
        return None, True  # e.g. =SUM(B2:J2): a derived total, recomputed in SQL
    try:
        return float(s.replace(",", "")), False
    except ValueError:
        return None, False


def parse_workbook() -> tuple[list[dict], list[dict]]:
    wb = openpyxl.load_workbook(RAW / "Certified-Values-1999-2026.xlsx", read_only=True)
    long_rows, skipped = [], []
    for name in wb.sheetnames:
        if not name.isdigit():
            continue
        year = int(name)
        ws = wb[name]
        it = ws.iter_rows(values_only=True)
        header = [str(h).strip() if h is not None else None for h in next(it)]
        # normalise known header typos
        header = ["School District" if (h or "").lower().startswith("schoo") else h for h in header]
        for row in it:
            label = row[0]
            if label is None or str(label).strip() == "":
                continue
            m = DISTRICT_RE.match(str(label).strip())
            if not m:
                skipped.append({"year": year, "label": str(label).strip()})
                continue
            code, dname = m.group(1), m.group(2)
            for col, cell in zip(header, row):
                if col in VALUE_COLUMNS:
                    val, was_formula = eval_cell(cell)
                    if val is not None:
                        long_rows.append({
                            "year": year, "district_code": code, "district_name": dname,
                            "column_name": col, "value": val, "from_formula": was_formula,
                        })
    print(f"  workbook parsed: {len(long_rows)} cells; skipped non-district rows: {skipped}")
    return long_rows, skipped


# ---------------------------------------------------------------------------
# 3. Comptroller ratio study HTML
# ---------------------------------------------------------------------------

def parse_ratio_study() -> list[dict]:
    t = (RAW / "comptroller-2024-ratio-study-williamson.html").read_text(encoding="utf-8", errors="replace")
    t = re.sub(r"<script.*?</script>|<style.*?</style>", "", t, flags=re.S)
    cells = [htmllib.unescape(re.sub(r"<[^>]+>", "", c)).strip() for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", t, flags=re.S)]
    cells = [c for c in cells if c != ""]
    rows = []
    cat_re = re.compile(r"^([A-Z][0-9]?)\.(.+)$|^(OVERALL)$")
    i = 0
    while i < len(cells):
        m = cat_re.match(cells[i])
        if m and i + 7 < len(cells):
            code = m.group(1) or "OVERALL"
            label = (m.group(2) or "Overall").strip()
            vals = cells[i + 1:i + 8]

            def num(s):
                s = s.replace(",", "").strip()
                return None if s in ("*", "") else float(s)

            rows.append({
                "category_code": code, "category_label": label,
                "sample_n": num(vals[0]), "cad_reported_value": num(vals[1]),
                "median_ratio": num(vals[2]), "cod": num(vals[3]),
                "pct_within_10": num(vals[4]), "pct_within_25": num(vals[5]), "prd": num(vals[6]),
            })
            i += 8
        else:
            i += 1
    if not any(r["category_code"] == "A" for r in rows):
        raise SystemExit("ratio study parse failed")
    print(f"  ratio study parsed: {len(rows)} categories")
    return rows


# ---------------------------------------------------------------------------
# 4. Load into DuckDB, run SQL, assert, export
# ---------------------------------------------------------------------------

def write_csv(path: Path, rows: list[dict]):
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)


def run_sql_file(con, path: Path):
    for stmt in [s.strip() for s in path.read_text().split(";\n") if s.strip()]:
        con.execute(stmt)


def run_assertions(con) -> list[dict]:
    results = []
    text = (SQL_DIR / "03_assertions.sql").read_text()
    for block in [b.strip() for b in text.split(";\n") if b.strip()]:
        m = re.search(r"--\s*(assert|warn):\s*(.+)\n", block)
        if not m:
            continue
        kind, name = m.group(1), m.group(2).strip()
        n = con.execute(block).fetchall()
        ok = len(n) == 0
        status = "PASS" if ok else ("WARN" if kind == "warn" else "FAIL")
        results.append({"assertion": name, "kind": kind, "status": status, "passed": ok or kind == "warn",
                        "rows": [list(map(str, r)) for r in n][:20]})
        print(f"  [{status}] {name}" + ("" if ok else f" -> {len(n)} row(s)"))
    if any(r["status"] == "FAIL" for r in results):
        raise SystemExit("Reconciliation assertions FAILED")
    return results


def rows_to_dicts(con, sql: str) -> list[dict]:
    cur = con.execute(sql)
    cols = [d[0] for d in cur.description]
    out = []
    for row in cur.fetchall():
        d = {}
        for c, v in zip(cols, row):
            if isinstance(v, float) and v.is_integer() and abs(v) < 1e15:
                v = int(v)
            d[c] = v
        out.append(d)
    return out


def export_json(name: str, payload, provenance: dict):
    OUT.mkdir(parents=True, exist_ok=True)
    doc = {"generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "provenance": provenance, "data": payload}
    (OUT / f"{name}.json").write_text(json.dumps(doc, indent=1, default=str))
    print(f"  wrote public/data/{name}.json")


def main():
    print("1) verifying annual-report transcription")
    transcription = verify_transcription()
    print("2) parsing certified-values workbook")
    wb_rows, skipped = parse_workbook()
    print("3) parsing comptroller ratio study")
    ratio_rows = parse_ratio_study()

    STAGING.mkdir(parents=True, exist_ok=True)
    write_csv(STAGING / "annual_report_protests.csv", transcription)
    write_csv(STAGING / "certified_values_long.csv", wb_rows)
    write_csv(STAGING / "ratio_study_2024.csv", ratio_rows)

    if DB_PATH.exists():
        DB_PATH.unlink()
    con = duckdb.connect(str(DB_PATH))
    print("4) loading DuckDB and running SQL")
    run_sql_file(con, SQL_DIR / "01_load.sql")
    run_sql_file(con, SQL_DIR / "02_derived.sql")
    print("5) reconciliation assertions")
    assertions = run_assertions(con)

    print("6) exporting JSON")
    prov_annual = {"source_id": "annual_report_2025", "note": "Hand-transcribed; every value verified against PDF text on the cited page at build time."}
    export_json("protests", {
        "by_year": rows_to_dicts(con, "SELECT * FROM protest_wide ORDER BY year"),
        "derived": rows_to_dicts(con, "SELECT * FROM protest_derived ORDER BY year"),
        "change_2024_2025": rows_to_dicts(con, "SELECT * FROM protest_change_2024_2025 ORDER BY sort_order"),
        "property_type_long": rows_to_dicts(con, "SELECT * FROM protest_property_type ORDER BY year, sort_order"),
        "transcription": transcription,
    }, prov_annual)

    export_json("certified_values", {
        "county_by_year": rows_to_dicts(con, "SELECT * FROM certified_county_by_year_flagged ORDER BY year"),
        "district_latest": rows_to_dicts(con, "SELECT * FROM certified_district_latest ORDER BY total_market DESC"),
        "columns_by_year": rows_to_dicts(con, "SELECT year, list(DISTINCT column_name ORDER BY column_name) AS columns FROM certified_values_long GROUP BY year ORDER BY year"),
        "formula_cells_by_year": rows_to_dicts(con, "SELECT year, count(*) FILTER (WHERE from_formula) AS formula_cells, count(*) AS cells FROM certified_values_long GROUP BY year ORDER BY year"),
        "skipped_rows": skipped,
        "anomalies": rows_to_dicts(con, "SELECT * FROM certified_anomalies ORDER BY year, district_code NULLS FIRST"),
        "year_flags": rows_to_dicts(con, "SELECT * FROM certified_year_flags ORDER BY year"),
    }, {"source_id": "certified_values_workbook",
        "note": "Headline total_market basis: 1999–2019 = sum of the ten value components (LandHS, LandNHS, AgMkt, TimMkt, ExemptAgMkt, ImpHS, ImpNHS, PersonalValue, MineralValue, AutoValue), which is the workbook's own 'Total Market' formula (=SUM(B:J)) in the 1999–2004 sheets; 2020–2026 = the sheet's reported 'Market' column. The component sum reconciles exactly to the Market column in 2023–2025 (asserted at build); discrepancies in 2020–2022 and 2026 are surfaced as warnings and listed in 'anomalies', not corrected. Standard ISD rows only: 'Grand Total' rows (2014–2016) and the Taylor ISD Chapter 313 sub-rows (2024–2025) are excluded to avoid double counting."})

    export_json("ratio_study", {
        "categories": rows_to_dicts(con, "SELECT * FROM ratio_study ORDER BY category_code"),
    }, {"source_id": "comptroller_ratio_2024", "note": "Study results last updated Aug. 31, 2025 per the Comptroller page. '*' means the Comptroller did not calculate the statistic (fewer than five ratios or category too small)."})

    export_json("meta", {
        "sources": SOURCE_REGISTRY,
        "assertions": assertions,
        "build_date": date.today().isoformat(),
        "duckdb_version": duckdb.__version__,
        "python_version": sys.version.split()[0],
    }, {"source_id": "pipeline", "note": "Build metadata."})
    con.close()
    print("done")


if __name__ == "__main__":
    main()
