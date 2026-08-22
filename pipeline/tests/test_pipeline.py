"""Reconciliation tests against the generated DuckDB database and JSON exports.
Run after `python pipeline/build.py`:  python -m pytest pipeline/tests -q
"""
import json
from pathlib import Path

import duckdb
import pytest

ROOT = Path(__file__).resolve().parents[2]
DB = ROOT / "data" / "wcad.duckdb"
OUT = ROOT / "public" / "data"


@pytest.fixture(scope="module")
def con():
    assert DB.exists(), "run pipeline/build.py first"
    c = duckdb.connect(str(DB), read_only=True)
    yield c
    c.close()


def one(con, sql):
    return con.execute(sql).fetchone()[0]


def test_owner_plus_agent_equals_total(con):
    assert one(con, "SELECT count(*) FROM protest_wide WHERE owner_filed + agent_filed <> total_protests") == 0


def test_channels_equal_total(con):
    assert one(con, "SELECT count(*) FROM protest_wide WHERE non_online + online + settlement_offers <> total_protests") == 0


def test_property_types_equal_total(con):
    assert one(con, """SELECT count(*) FROM protest_wide
        WHERE residential + commercial + bpp + land + agricultural + exemptions <> total_protests""") == 0


def test_headline_growth(con):
    r = con.execute("SELECT change, change_pct FROM protest_change_2024_2025 WHERE metric='total_protests'").fetchone()
    assert r[0] == 20228
    assert round(r[1], 3) == 0.235


def test_agent_owner_decomposition(con):
    rows = dict(con.execute("SELECT metric, (change, share_of_total_protest_increase) FROM protest_change_2024_2025 WHERE metric IN ('agent_filed','owner_filed')").fetchall())
    assert rows["agent_filed"][0] == 15492 and rows["owner_filed"][0] == 4736
    assert round(rows["agent_filed"][1], 3) == 0.766 and round(rows["owner_filed"][1], 3) == 0.234


def test_protest_to_notice_ratio_range(con):
    lo, hi = con.execute("SELECT min(protest_to_notice_ratio), max(protest_to_notice_ratio) FROM protest_derived").fetchone()
    assert 0.24 < lo < 0.25 and round(hi, 3) == 0.358


def test_arb_changes(con):
    r = con.execute("SELECT arb_hearings_change_pct, arb_value_change_change_pct, arb_value_change_share FROM protest_derived WHERE year=2025").fetchone()
    assert round(r[0], 2) == 1.11 and round(r[1], 2) == 1.33 and round(r[2], 3) == 0.457
    assert round(one(con, "SELECT arb_value_change_share FROM protest_derived WHERE year=2024"), 3) == 0.414


def test_certified_values_all_years(con):
    years = [r[0] for r in con.execute("SELECT year FROM certified_county_by_year ORDER BY year").fetchall()]
    assert years == list(range(1999, 2027))


def test_certified_market_reconciles_2023_2025(con):
    assert one(con, """SELECT count(*) FROM certified_district_year
        WHERE year BETWEEN 2023 AND 2025 AND abs(component_market - market_reported) > 0.0001 * market_reported""") == 0


def test_no_special_rows_double_counted(con):
    assert one(con, "SELECT count(*) FROM certified_values_long WHERE district_code NOT SIMILAR TO 'S[A-Z]{2}'") == 0
    assert one(con, "SELECT max(districts) FROM certified_county_by_year") == 16


def test_ratio_study_headline(con):
    rows = {r[0]: r[1:] for r in con.execute("SELECT category_code, sample_n, median_ratio, cod, pct_within_10, pct_within_25, prd FROM ratio_study").fetchall()}
    assert rows["A"] == (3670, 0.96, 7.57, 75.59, 95.97, 1.01)
    assert rows["E"] == (177, 1.00, 21.52, 37.85, 68.36, 1.07)
    assert rows["F1"] == (303, 0.97, 11.22, 63.70, 86.47, 1.00)
    assert rows["B"][1] is None  # '*' preserved as null


def test_json_exports_exist_and_small():
    for name in ["protests", "certified_values", "ratio_study", "meta"]:
        p = OUT / f"{name}.json"
        assert p.exists()
        assert p.stat().st_size < 250_000
        doc = json.loads(p.read_text())
        assert {"generated_at", "provenance", "data"} <= set(doc)


def test_meta_assertions_all_passed():
    meta = json.loads((OUT / "meta.json").read_text())["data"]
    assert all(a["passed"] for a in meta["assertions"])
    assert any(a["status"] == "WARN" for a in meta["assertions"])  # known, documented source discrepancies
