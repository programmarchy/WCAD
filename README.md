# Williamson Appraisal Data Brief

An independent, factual dashboard built from Williamson Central Appraisal District (WCAD)
public data and the Texas Comptroller's 2024 ratio study. *Independent analysis of public
data. Not affiliated with WCAD.*

The site leads with the 2025 protest increase (+23.5%), immediately adds the nuance
(agent filings, the Agent Portal channel shift, what the data cannot say about causes),
and features a campaign question about publishing dated, current-year snapshots of protest
outcomes. A dedicated `/questions/` page collects every oversight question. The brief then
covers hearings, 28 years of certified values, the ratio study, the board's legal scope,
and a full methodology with sources.

## Architecture

```
dashboard/
├── pipeline/                 # reproducible Python + DuckDB ingestion
│   ├── build.py              # download-free build: parses data/raw → DuckDB → public/data/*.json
│   ├── sql/01_load.sql       # staged CSV → DuckDB tables
│   ├── sql/02_derived.sql    # derived tables (ratios, decompositions, county sums, anomalies)
│   ├── sql/03_assertions.sql # reconciliation checks (assert = fails build, warn = documented)
│   ├── sources/              # hand transcription of the annual report + PROVENANCE.md
│   ├── tests/                # pytest suite against the generated database
│   └── requirements.txt
├── data/raw/                 # downloaded public source files (PDF, XLSX, HTML)
├── data/wcad.duckdb          # generated DuckDB database (not committed)
├── data/staging/             # generated intermediate CSVs (not committed)
├── public/data/*.json        # generated artifacts read by the frontend (committed)
├── questions/index.html      # second static entry point for campaign questions
├── src/                      # React 19 + Vite 7 + Recharts 3 static frontend (TypeScript)
└── dist/                     # production build output
```

DuckDB is the analytical layer: every number on the page comes from a DuckDB table exported
to JSON. DuckDB does not run in the browser.

## Requirements

- Python 3.12 (3.10+ should work) and `uv` or `pip`
- Node 22 and npm 10
- Network access only for the one-time source download (files are already in `data/raw`)

## Commands

```bash
cd dashboard

# 1. Python environment for the pipeline
uv venv .venv -p 3.12 && uv pip install -p .venv/bin/python -r pipeline/requirements.txt
#    (or: python3 -m venv .venv && .venv/bin/pip install -r pipeline/requirements.txt)
source .venv/bin/activate

# 2. Build the DuckDB database and JSON artifacts (verifies the transcription and runs assertions)
python pipeline/build.py

# 3. Run the reconciliation tests against the generated database
python -m pytest pipeline/tests -q

# 4. Frontend
npm install
npm run dev        # local dev server (http://localhost:5173)
npm run build      # typecheck + production build → dist/
npm run preview    # serve the production build (http://localhost:4173)
npm test           # vitest unit tests for formatting helpers

# Everything, in order (requires the venv to be active):
npm run verify
```

`dist/` is fully static and uses a relative base path, so it can be served from any
directory or sub-path (`npx serve dist`, S3, GitHub Pages, …).

## Re-downloading the sources

The raw files were retrieved on 2026-08-21. To refresh them:

```bash
cd dashboard/data/raw
curl -sSL -o Annual-Report-2025.pdf https://www.wcad.org/wp-content/uploads/2025/11/Annual-Report-2025.pdf
curl -sSL -o Certified-Values-1999-2026.xlsx https://www.wcad.org/wp-content/uploads/2026/07/Certified-Values-1999-2026.xlsx
curl -sSL -o comptroller-2024-ratio-study-williamson.html https://comptroller.texas.gov/auto-data/PT2/ratio-study/2024/2460000001A.php
curl -sSL -o PropertyDataExportFileLayout.pdf https://documents.wcad.org/DataDownloads/PropertyDataExportFileLayout.pdf
curl -sSL -o CertifiedSupplementRollFileLayout.pdf https://documents.wcad.org/DataDownloads/CertifiedSupplementRollFileLayout.pdf
curl -sSL -o sos-2-68f-appraisal-board-duties.pdf https://www.sos.state.tx.us/elections/forms/pol-sub/2-68f.pdf
```

If the annual report is republished with different numbers, the build fails at the
transcription check until `pipeline/sources/annual_report_2025_protests.csv` is updated.

## Data integrity

`pipeline/build.py`:

1. **Transcription verification** – every one of the 86 hand-transcribed annual-report values
   must appear (comma-formatted) in the pdfplumber text of its cited page.
2. **Workbook parsing** – one sheet per year, one row per ISD. Cells of the form `=a+b` are
   evaluated (digits and `+ - ( )` only); `=SUM(...)` derived totals are recomputed in SQL.
   `Grand Total` rows and Taylor ISD Chapter 313 sub-rows are skipped and listed in the export.
3. **Assertions** (`sql/03_assertions.sql`) – owner + agent = total; non-online + online +
   settlement = total; six property types = total; ARB outcomes = hearings (2021–2024);
   the 23.5% headline; the owner/agent decomposition; all years 1999–2026 present; the
   component sum reconciles to the `Market` column for 2023–2025; ratio-study sample sizes.
4. **Warnings** (documented, not failing): 2025 ARB rows sum to 5,276 vs 5,283 hearings;
   2002 and 2013 workbook sheets are exact duplicates of the prior year; 12 district rows in
   2020–2022/2026 have component values that do not sum to the sheet's `Market` column.

All assertion results are exported to `public/data/meta.json` and rendered in the
Methodology section of the site.

## Sources

| Source | URL |
|---|---|
| WCAD 2025 Annual Report (protest tables, pp. 23–26) | https://www.wcad.org/wp-content/uploads/2025/11/Annual-Report-2025.pdf |
| WCAD Certified Values 1999–2026 workbook | https://www.wcad.org/wp-content/uploads/2026/07/Certified-Values-1999-2026.xlsx |
| WCAD historical data page | https://www.wcad.org/historical-data/ |
| WCAD data downloads + file layouts | https://www.wcad.org/data-downloads/ |
| Texas Comptroller 2024 ratio study, Williamson CAD | https://comptroller.texas.gov/auto-data/PT2/ratio-study/2024/2460000001A.php |
| Texas SOS form 2-68, board-member duties | https://www.sos.state.tx.us/elections/forms/pol-sub/2-68f.pdf |

## Limitations

- The annual-report figures are a manual transcription (machine-verified against the PDF text).
- Certified values are nominal dollars; the workbook itself contains duplicated sheets and
  inconsistent component cells, which the site flags rather than corrects.
- The ratio-study statistics are reproduced, not recomputed; small samples limit interpretation.
- No parcel-level data, owner names, or maps are used anywhere.
- Chart colors follow a color-blind-safe categorical order (blue, orange, aqua); every chart
  has direct labels, an accessible tooltip, and a "view as table" fallback. Chart animation
  is disabled; the only motion is a short CSS fade that honours `prefers-reduced-motion`.
