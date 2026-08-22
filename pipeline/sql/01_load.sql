-- Load staged CSVs (written by build.py from the raw sources) into DuckDB tables.
CREATE OR REPLACE TABLE annual_report_protests AS
SELECT metric_key, metric_label, CAST(year AS INTEGER) AS year, CAST(value AS BIGINT) AS value,
       CAST(source_page AS INTEGER) AS source_page, source_table
FROM read_csv('data/staging/annual_report_protests.csv', header = true, all_varchar = true);

CREATE OR REPLACE TABLE certified_values_long AS
SELECT CAST(year AS INTEGER) AS year, district_code, district_name, column_name,
       CAST(value AS DOUBLE) AS value, CAST(from_formula AS BOOLEAN) AS from_formula
FROM read_csv('data/staging/certified_values_long.csv', header = true, all_varchar = true);

CREATE OR REPLACE TABLE ratio_study AS
SELECT category_code, category_label,
       TRY_CAST(sample_n AS INTEGER) AS sample_n,
       TRY_CAST(cad_reported_value AS BIGINT) AS cad_reported_value,
       TRY_CAST(median_ratio AS DOUBLE) AS median_ratio,
       TRY_CAST(cod AS DOUBLE) AS cod,
       TRY_CAST(pct_within_10 AS DOUBLE) AS pct_within_10,
       TRY_CAST(pct_within_25 AS DOUBLE) AS pct_within_25,
       TRY_CAST(prd AS DOUBLE) AS prd
FROM read_csv('data/staging/ratio_study_2024.csv', header = true, all_varchar = true, nullstr = '')
