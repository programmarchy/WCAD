-- Each statement returns violating rows; the build fails if any assertion returns rows.
-- assert: owner-filed + agent-filed = total protests (every year)
SELECT year, owner_filed, agent_filed, total_protests FROM protest_wide WHERE owner_filed + agent_filed <> total_protests;

-- assert: non-online + online + settlement offers = total protests (every year)
SELECT year, non_online, online, settlement_offers, total_protests FROM protest_wide WHERE non_online + online + settlement_offers <> total_protests;

-- assert: six property-type categories sum to total protests (every year)
SELECT year, residential + commercial + bpp + land + agricultural + exemptions AS cat_sum, total_protests FROM protest_wide
WHERE residential + commercial + bpp + land + agricultural + exemptions <> total_protests;

-- assert: ARB value changes + no-change/dismissals = ARB hearings for 2021-2024
SELECT year, arb_value_change, arb_no_change, arb_hearings FROM protest_wide WHERE year < 2025 AND arb_value_change + arb_no_change <> arb_hearings;

-- warn: 2025 ARB rows in the annual report do not sum to hearings (2,414 + 2,862 = 5,276 vs 5,283 reported; 7 unexplained)
SELECT year, arb_value_change, arb_no_change, arb_hearings, arb_hearings - arb_value_change - arb_no_change AS gap FROM protest_wide WHERE arb_value_change + arb_no_change <> arb_hearings;

-- assert: all five years 2021-2025 present with every core metric
SELECT year FROM protest_wide WHERE notices IS NULL OR total_protests IS NULL OR owner_filed IS NULL OR online IS NULL OR arb_hearings IS NULL
UNION ALL SELECT y FROM (SELECT unnest([2021,2022,2023,2024,2025]) AS y) WHERE y NOT IN (SELECT year FROM protest_wide);

-- assert: 2024->2025 protest increase is 20,228 (+23.5%)
SELECT * FROM protest_change_2024_2025 WHERE metric = 'total_protests' AND (change <> 20228 OR round(change_pct, 3) <> 0.235);

-- assert: owner + agent increases decompose the total increase exactly
SELECT sum(change) AS owner_plus_agent, (SELECT change FROM protest_change_2024_2025 WHERE metric = 'total_protests') AS total
FROM protest_change_2024_2025 WHERE metric IN ('owner_filed','agent_filed')
HAVING sum(change) <> (SELECT change FROM protest_change_2024_2025 WHERE metric = 'total_protests');

-- assert: certified workbook has every year 1999-2026
SELECT y FROM (SELECT unnest(range(1999, 2027)) AS y) WHERE y NOT IN (SELECT year FROM certified_county_by_year);

-- assert: component sum reconciles exactly to the explicit Market column for 2023-2025 (per district)
SELECT year, district_code, component_market, market_reported FROM certified_district_year
WHERE year BETWEEN 2023 AND 2025 AND abs(component_market - market_reported) > 0.0001 * market_reported;

-- warn: component sum vs reported Market column differ by >0.01% (other years; surfaced as anomalies, headline uses Market)
SELECT year, district_code, component_market, market_reported FROM certified_district_year
WHERE market_reported IS NOT NULL AND abs(component_market - market_reported) > 0.0001 * market_reported;

-- warn: year sheets that are exact duplicates of the prior year's sheet (2002, 2013 expected)
SELECT year, flag FROM certified_year_flags WHERE flag LIKE 'Every cell%';

-- assert: county total market is positive and no year drops below 50% of the prior year (guards against parse failures)
SELECT year, total_market, total_market_change_pct FROM certified_county_by_year WHERE total_market <= 0 OR total_market_change_pct < -0.5;

-- assert: ratio study has the three headline classes with the expected sample sizes
SELECT count(*) AS n FROM ratio_study WHERE (category_code, sample_n) IN (('A',3670),('E',177),('F1',303)) HAVING count(*) <> 3
