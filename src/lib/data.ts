/** Types for the JSON artifacts exported by pipeline/build.py into public/data. */
export interface Envelope<T> {
  generated_at: string
  provenance: { source_id: string; note: string }
  data: T
}

export interface ProtestYear {
  year: number
  notices: number
  total_protests: number
  owner_filed: number
  agent_filed: number
  residential: number
  commercial: number
  bpp: number
  land: number
  agricultural: number
  exemptions: number
  informal_hearings: number
  arb_hearings: number
  arb_value_change: number
  arb_no_change: number
  non_online: number
  online: number
  settlement_offers: number
  agent_portal_filings: number | null
}

export interface ProtestDerived {
  year: number
  total_protests: number
  protest_to_notice_ratio: number
  agent_share: number
  owner_share: number
  online_share: number
  non_online_share: number
  settlement_share: number
  arb_value_change_share: number
  protests_change: number | null
  protests_change_pct: number | null
  arb_hearings_change_pct: number | null
  arb_value_change_change_pct: number | null
  informal_hearings_per_protest: number
}

export interface ProtestChange {
  sort_order: number
  metric: string
  label: string
  v2024: number
  v2025: number
  change: number
  change_pct: number
  share_of_total_protest_increase: number
}

export interface TranscriptionRow {
  metric_key: string
  metric_label: string
  year: string
  value: string
  source_page: string
  source_table: string
}

export interface ProtestsData {
  by_year: ProtestYear[]
  derived: ProtestDerived[]
  change_2024_2025: ProtestChange[]
  property_type_long: { year: number; metric_key: string; metric_label: string; value: number; sort_order: number; share: number }[]
  transcription: TranscriptionRow[]
}

export interface CountyYear {
  year: number
  districts: number
  n_properties: number | null
  total_market: number
  component_market: number
  market_reported: number | null
  taxable_reported: number | null
  total_market_basis: string
  component_vs_reported_gap: number | null
  land_market: number
  ag_timber_market: number
  improvement_market: number
  imp_hs: number
  imp_nhs: number
  personal_mineral_market: number
  hs_cap_adj: number | null
  exempt_value: number | null
  total_market_change_pct: number | null
  any_formula_cells: boolean
  duplicate_of_prior_year: boolean
}

export interface DistrictLatest {
  year: number
  district_code: string
  district_name: string
  n_properties: number
  total_market: number
  taxable_reported: number | null
  share_of_county_market: number
}

export interface CertifiedData {
  county_by_year: CountyYear[]
  district_latest: DistrictLatest[]
  columns_by_year: { year: number; columns: string[] }[]
  formula_cells_by_year: { year: number; formula_cells: number; cells: number }[]
  skipped_rows: { year: number; label: string }[]
  anomalies: { year: number; district_code: string | null; district_name: string | null; note: string }[]
  year_flags: { year: number; flag: string }[]
}

export interface RatioCategory {
  category_code: string
  category_label: string
  sample_n: number | null
  cad_reported_value: number | null
  median_ratio: number | null
  cod: number | null
  pct_within_10: number | null
  pct_within_25: number | null
  prd: number | null
}

export interface RatioData {
  categories: RatioCategory[]
}

export interface SourceEntry {
  id: string
  title: string
  url: string
  extra_urls?: string[]
  local?: string
  retrieved: string
  method: string
}

export interface MetaData {
  sources: SourceEntry[]
  assertions: { assertion: string; kind: string; status: string; passed: boolean; rows: string[][] }[]
  build_date: string
  duckdb_version: string
  python_version: string
}

export interface Brief {
  protests: Envelope<ProtestsData>
  certified: Envelope<CertifiedData>
  ratio: Envelope<RatioData>
  meta: Envelope<MetaData>
}

async function getJson<T>(name: string): Promise<Envelope<T>> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/${name}.json`)
  if (!res.ok) throw new Error(`Failed to load ${name}.json (${res.status})`)
  return res.json() as Promise<Envelope<T>>
}

export async function loadBrief(): Promise<Brief> {
  const [protests, certified, ratio, meta] = await Promise.all([
    getJson<ProtestsData>('protests'),
    getJson<CertifiedData>('certified_values'),
    getJson<RatioData>('ratio_study'),
    getJson<MetaData>('meta'),
  ])
  return { protests, certified, ratio, meta }
}
