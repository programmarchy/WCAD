-- ---------------------------------------------------------------
-- Protest workload (annual report, 2021–2025)
-- ---------------------------------------------------------------
CREATE OR REPLACE TABLE protest_wide AS
SELECT year,
  max(value) FILTER (WHERE metric_key = 'notices')            AS notices,
  max(value) FILTER (WHERE metric_key = 'total_protests')     AS total_protests,
  max(value) FILTER (WHERE metric_key = 'owner_filed')        AS owner_filed,
  max(value) FILTER (WHERE metric_key = 'agent_filed')        AS agent_filed,
  max(value) FILTER (WHERE metric_key = 'residential')        AS residential,
  max(value) FILTER (WHERE metric_key = 'commercial')         AS commercial,
  max(value) FILTER (WHERE metric_key = 'bpp')                AS bpp,
  max(value) FILTER (WHERE metric_key = 'land')               AS land,
  max(value) FILTER (WHERE metric_key = 'agricultural')       AS agricultural,
  max(value) FILTER (WHERE metric_key = 'exemptions')         AS exemptions,
  max(value) FILTER (WHERE metric_key = 'informal_hearings')  AS informal_hearings,
  max(value) FILTER (WHERE metric_key = 'arb_hearings')       AS arb_hearings,
  max(value) FILTER (WHERE metric_key = 'arb_value_change')   AS arb_value_change,
  max(value) FILTER (WHERE metric_key = 'arb_no_change')      AS arb_no_change,
  max(value) FILTER (WHERE metric_key = 'non_online')         AS non_online,
  max(value) FILTER (WHERE metric_key = 'online')             AS online,
  max(value) FILTER (WHERE metric_key = 'settlement_offers')  AS settlement_offers,
  max(value) FILTER (WHERE metric_key = 'agent_portal_filings') AS agent_portal_filings
FROM annual_report_protests
GROUP BY year;

-- Ratios and year-over-year changes. Percentages are stored as fractions (0.292), formatted in the UI.
CREATE OR REPLACE TABLE protest_derived AS
SELECT year,
  total_protests,
  total_protests * 1.0 / notices                                   AS protest_to_notice_ratio,
  agent_filed * 1.0 / total_protests                               AS agent_share,
  owner_filed * 1.0 / total_protests                               AS owner_share,
  online * 1.0 / total_protests                                    AS online_share,
  non_online * 1.0 / total_protests                                AS non_online_share,
  settlement_offers * 1.0 / total_protests                         AS settlement_share,
  arb_value_change * 1.0 / arb_hearings                            AS arb_value_change_share,
  total_protests - lag(total_protests) OVER (ORDER BY year)        AS protests_change,
  total_protests * 1.0 / lag(total_protests) OVER (ORDER BY year) - 1 AS protests_change_pct,
  arb_hearings * 1.0 / lag(arb_hearings) OVER (ORDER BY year) - 1  AS arb_hearings_change_pct,
  arb_value_change * 1.0 / lag(arb_value_change) OVER (ORDER BY year) - 1 AS arb_value_change_change_pct,
  informal_hearings * 1.0 / total_protests                         AS informal_hearings_per_protest
FROM protest_wide;

-- 2024 -> 2025 decomposition of the net increase.
CREATE OR REPLACE TABLE protest_change_2024_2025 AS
WITH p AS (
  SELECT a.*, b.total_protests AS t25, b.owner_filed AS o25, b.agent_filed AS a25,
         b.online AS on25, b.non_online AS non25, b.settlement_offers AS s25,
         b.arb_hearings AS h25, b.arb_value_change AS v25, b.arb_no_change AS n25, b.notices AS nt25,
         b.residential AS r25, b.commercial AS c25, b.bpp AS bpp25, b.land AS l25, b.agricultural AS ag25, b.exemptions AS ex25,
         b.informal_hearings AS inf25
  FROM protest_wide a JOIN protest_wide b ON a.year = 2024 AND b.year = 2025
), rows_ AS (
  SELECT 1 AS sort_order, 'total_protests' AS metric, 'Total protests' AS label, total_protests AS v2024, t25 AS v2025 FROM p UNION ALL
  SELECT 2, 'owner_filed', 'Owner-filed protests', owner_filed, o25 FROM p UNION ALL
  SELECT 3, 'agent_filed', 'Agent-filed protests', agent_filed, a25 FROM p UNION ALL
  SELECT 4, 'notices', 'Appraisal notices mailed', notices, nt25 FROM p UNION ALL
  SELECT 5, 'online', 'Online protests', online, on25 FROM p UNION ALL
  SELECT 6, 'non_online', 'Non-online protests', non_online, non25 FROM p UNION ALL
  SELECT 7, 'settlement_offers', 'Settlement offers', settlement_offers, s25 FROM p UNION ALL
  SELECT 8, 'arb_hearings', 'ARB hearings', arb_hearings, h25 FROM p UNION ALL
  SELECT 9, 'arb_value_change', 'ARB value-change decisions', arb_value_change, v25 FROM p UNION ALL
  SELECT 10, 'arb_no_change', 'ARB dismissals / no change', arb_no_change, n25 FROM p UNION ALL
  SELECT 11, 'informal_hearings', 'Informal hearings', informal_hearings, inf25 FROM p UNION ALL
  SELECT 12, 'residential', 'Residential protests', residential, r25 FROM p UNION ALL
  SELECT 13, 'commercial', 'Commercial protests', commercial, c25 FROM p UNION ALL
  SELECT 14, 'bpp', 'Business personal property protests', bpp, bpp25 FROM p UNION ALL
  SELECT 15, 'land', 'Land protests', land, l25 FROM p UNION ALL
  SELECT 16, 'agricultural', 'Agricultural protests', agricultural, ag25 FROM p UNION ALL
  SELECT 17, 'exemptions', 'Exemption protests', exemptions, ex25 FROM p
)
SELECT sort_order, metric, label, v2024, v2025,
       v2025 - v2024                                     AS change,
       (v2025 - v2024) * 1.0 / v2024                     AS change_pct,
       (v2025 - v2024) * 1.0 / (SELECT t25 - total_protests FROM p) AS share_of_total_protest_increase
FROM rows_;

CREATE OR REPLACE TABLE protest_property_type AS
SELECT year, metric_key, metric_label, value,
       CASE metric_key WHEN 'residential' THEN 1 WHEN 'commercial' THEN 2 WHEN 'bpp' THEN 3
                       WHEN 'land' THEN 4 WHEN 'agricultural' THEN 5 WHEN 'exemptions' THEN 6 END AS sort_order,
       value * 1.0 / sum(value) OVER (PARTITION BY year) AS share
FROM annual_report_protests
WHERE metric_key IN ('residential','commercial','bpp','land','agricultural','exemptions');

-- ---------------------------------------------------------------
-- Certified values (workbook, 1999–2026)
-- ---------------------------------------------------------------
CREATE OR REPLACE TABLE certified_district_year AS
SELECT year, district_code, any_value(district_name) AS district_name,
  sum(value) FILTER (WHERE column_name = 'Number of Properties') AS n_properties,
  sum(value) FILTER (WHERE column_name = 'Market')   AS market_reported,
  sum(value) FILTER (WHERE column_name = 'Taxable')  AS taxable_reported,
  sum(value) FILTER (WHERE column_name IN ('LandHS','LandNHS','AgMkt','TimMkt','ExemptAgMkt','ImpHS','ImpNHS','PersonalValue','MineralValue','AutoValue')) AS component_market,
  -- headline: explicit Market column where the sheet has one (2020+), else the component sum (workbook's own 1999-2004 'Total Market' formula)
  coalesce(sum(value) FILTER (WHERE column_name = 'Market'),
           sum(value) FILTER (WHERE column_name IN ('LandHS','LandNHS','AgMkt','TimMkt','ExemptAgMkt','ImpHS','ImpNHS','PersonalValue','MineralValue','AutoValue'))) AS total_market,
  sum(value) FILTER (WHERE column_name IN ('LandHS','LandNHS'))              AS land_market,
  sum(value) FILTER (WHERE column_name IN ('AgMkt','TimMkt','ExemptAgMkt'))  AS ag_timber_market,
  sum(value) FILTER (WHERE column_name IN ('ImpHS','ImpNHS'))                AS improvement_market,
  sum(value) FILTER (WHERE column_name = 'ImpHS')                            AS imp_hs,
  sum(value) FILTER (WHERE column_name = 'ImpNHS')                           AS imp_nhs,
  sum(value) FILTER (WHERE column_name = 'LandHS')                           AS land_hs,
  sum(value) FILTER (WHERE column_name = 'LandNHS')                          AS land_nhs,
  sum(value) FILTER (WHERE column_name IN ('PersonalValue','MineralValue','AutoValue')) AS personal_mineral_market,
  sum(value) FILTER (WHERE column_name = 'HSCapAdj')     AS hs_cap_adj,
  sum(value) FILTER (WHERE column_name = 'ExemptValue')  AS exempt_value,
  sum(value) FILTER (WHERE column_name = 'AgUse')        AS ag_use_value,
  sum(value) FILTER (WHERE column_name = 'HSLocal')      AS hs_local,
  sum(value) FILTER (WHERE column_name = 'HSState')      AS hs_state,
  sum(value) FILTER (WHERE column_name = 'O65Local')     AS o65_local,
  sum(value) FILTER (WHERE column_name = 'O65State')     AS o65_state,
  sum(value) FILTER (WHERE column_name = 'DVTaken')      AS dv_taken,
  bool_or(from_formula) AS any_formula_cells
FROM certified_values_long
GROUP BY year, district_code;

CREATE OR REPLACE TABLE certified_county_by_year AS
SELECT year,
  count(*)                 AS districts,
  sum(n_properties)        AS n_properties,
  sum(total_market)        AS total_market,
  sum(component_market)    AS component_market,
  sum(market_reported)     AS market_reported,
  CASE WHEN sum(market_reported) IS NOT NULL THEN 'reported Market column' ELSE 'sum of value components' END AS total_market_basis,
  sum(component_market) * 1.0 / sum(market_reported) - 1 AS component_vs_reported_gap,
  sum(taxable_reported)    AS taxable_reported,
  sum(land_market)         AS land_market,
  sum(ag_timber_market)    AS ag_timber_market,
  sum(improvement_market)  AS improvement_market,
  sum(imp_hs)              AS imp_hs,
  sum(imp_nhs)             AS imp_nhs,
  sum(land_hs)             AS land_hs,
  sum(land_nhs)            AS land_nhs,
  sum(personal_mineral_market) AS personal_mineral_market,
  sum(hs_cap_adj)          AS hs_cap_adj,
  sum(exempt_value)        AS exempt_value,
  sum(ag_use_value)        AS ag_use_value,
  sum(hs_local)            AS hs_local,
  sum(hs_state)            AS hs_state,
  sum(o65_local)           AS o65_local,
  sum(o65_state)           AS o65_state,
  sum(dv_taken)            AS dv_taken,
  sum(total_market) * 1.0 / lag(sum(total_market)) OVER (ORDER BY year) - 1 AS total_market_change_pct,
  bool_or(any_formula_cells) AS any_formula_cells
FROM certified_district_year
GROUP BY year;

-- add duplicate-sheet flag after flags table exists (below); done via view


CREATE OR REPLACE TABLE certified_district_latest AS
SELECT d.year, d.district_code, d.district_name, d.n_properties, d.total_market, d.taxable_reported,
       d.total_market * 1.0 / sum(d.total_market) OVER () AS share_of_county_market
FROM certified_district_year d
WHERE d.year = (SELECT max(year) FROM certified_district_year);

-- Source-workbook oddities surfaced for the methodology page (not corrected).
CREATE OR REPLACE TABLE certified_year_flags AS
WITH cmp AS (
  SELECT a.year, count(*) AS cells, sum(CASE WHEN a.value = b.value THEN 1 ELSE 0 END) AS same_cells
  FROM certified_values_long a
  JOIN certified_values_long b ON a.year = b.year + 1 AND a.district_code = b.district_code AND a.column_name = b.column_name
  GROUP BY a.year
)
SELECT year, 'Every cell in the ' || year || ' sheet is identical to the ' || (year - 1) || ' sheet; the year appears to be a duplicated sheet in the source workbook.' AS flag
FROM cmp WHERE same_cells = cells
UNION ALL
SELECT year, 'Sheet uses "=base+supplement" formula cells; several component cells are inconsistent with the reported Market column (see district anomalies).' AS flag
FROM (SELECT year FROM certified_county_by_year WHERE any_formula_cells AND market_reported IS NOT NULL);

CREATE OR REPLACE TABLE certified_anomalies AS
SELECT year, NULL AS district_code, NULL AS district_name, flag AS note FROM certified_year_flags
UNION ALL
SELECT year, district_code, district_name,
       'Value components sum to ' || format('{:,.0f}', component_market) || ' but the sheet''s Market column reports ' || format('{:,.0f}', market_reported)
       || ' (' || format('{:+.1f}', (component_market / market_reported - 1) * 100) || '%). Headline uses the Market column.' AS note
FROM certified_district_year
WHERE market_reported IS NOT NULL AND abs(component_market - market_reported) > 0.0001 * market_reported

;
CREATE OR REPLACE VIEW certified_county_by_year_flagged AS
SELECT c.*, EXISTS (SELECT 1 FROM certified_year_flags f WHERE f.year = c.year AND f.flag LIKE 'Every cell%') AS duplicate_of_prior_year
FROM certified_county_by_year c
