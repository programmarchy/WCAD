import type { Brief } from '../lib/data'
import { fmtInt } from '../lib/format'
import { Section } from '../components/ui'

export function Methodology({ brief }: { brief: Brief }) {
  const meta = brief.meta.data
  const cert = brief.certified.data
  const tx = brief.protests.data.transcription
  const generated = new Date(brief.meta.generated_at)

  return (
    <Section
      id="methodology"
      num="09 · Methodology and sources"
      title="How this brief was built"
      lede={
        <>
          Everything shown here is derived from six public documents by a reproducible pipeline: raw files are downloaded, loaded into a DuckDB database, transformed in SQL,
          checked by reconciliation assertions, and exported as small JSON files that this page reads. Built {meta.build_date} with DuckDB {meta.duckdb_version} and Python {meta.python_version}.
        </>
      }
    >
      <div className="two-col">
        <div>
          <h3>Sources</h3>
          <ul className="sources" style={{ marginTop: '.75rem' }}>
            {meta.sources.map((s) => (
              <li key={s.id}>
                <span className="t">{s.title}</span>
                <span className="d">retrieved {s.retrieved}</span>
                <span className="m">{s.method}</span>
                <a className="u" href={s.url} target="_blank" rel="noopener noreferrer">{s.url}</a>
                {s.extra_urls?.map((u) => <a key={u} className="u" href={u} target="_blank" rel="noopener noreferrer">{u}</a>)}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Reconciliation checks</h3>
          <p className="small muted" style={{ marginTop: '.5rem' }}>Run at every build against the DuckDB tables. A failed <em>assert</em> stops the build; a <em>warn</em> is a known source discrepancy that is documented here instead of silently corrected.</p>
          <ul className="assert-list">
            {meta.assertions.map((a) => (
              <li key={a.assertion}>
                <span className={`badge ${a.status}`}>{a.status}</span>
                <span>
                  {a.assertion}
                  {a.rows.length > 0 && <span className="muted"> — {a.rows.length} row{a.rows.length === 1 ? '' : 's'} flagged</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="two-col" style={{ marginTop: '2.5rem' }}>
        <div className="prose">
          <h3>Definitions and calculation notes</h3>
          <dl className="defs">
            <dt>Appraisal year</dt>
            <dd>The tax year whose January 1 values are being appraised; 2025 protests concern 2025 notices of appraised value.</dd>
            <dt>Protest</dt>
            <dd>A formal appeal filed with the Appraisal Review Board. Counts are WCAD's as printed; the report does not define whether multi-account filings are counted per account.</dd>
            <dt>Owner-filed / agent-filed</dt>
            <dd>The annual report's “Property Owners” and “Tax Agents” rows. The two sum to total protests in every year.</dd>
            <dt>Non-online / online / settlement offer</dt>
            <dd>The annual report's three-way channel split. Settlement offers are appeals accepted and closed online. The three sum to total protests; “online” therefore excludes settlements.</dd>
            <dt>Percent change</dt>
            <dd>(value₂₀₂₅ − value₂₀₂₄) ÷ value₂₀₂₄, shown to one decimal. The headline 23.5% is (106,418 − 86,190) ÷ 86,190.</dd>
            <dt>Share of net increase</dt>
            <dd>(component change) ÷ (total change). Agent-filed: 15,492 ÷ 20,228 = 76.6%; owner-filed: 4,736 ÷ 20,228 = 23.4%.</dd>
            <dt>Value-change share</dt>
            <dd>ARB value-change decisions ÷ ARB hearings: 1,038 ÷ 2,505 = 41.4% (2024); 2,414 ÷ 5,283 = 45.7% (2025).</dd>
            <dt>Certified market value</dt>
            <dd>County sum of school-district rows. 1999–2019: sum of the ten component columns (the workbook's own <em>Total Market</em> formula). 2020–2026: the sheet's <em>Market</em> column. Grand-total rows and Taylor ISD Chapter 313 sub-rows are excluded. Nominal dollars.</dd>
            <dt>Ratio-study statistics</dt>
            <dd>As published by the Comptroller; not recomputed. Median ratio, COD and PRD are defined in section 06.</dd>
          </dl>
        </div>
        <div className="prose">
          <h3>Known source limitations</h3>
          <ul style={{ paddingLeft: '1.1rem', fontSize: '.92rem', color: 'var(--ink-2)' }}>
            <li>The annual-report tables were transcribed by hand ({tx.length} values). The build re-extracts the PDF text and fails if any value is missing from its cited page.</li>
            <li>2025 ARB outcomes (2,414 + 2,862 = 5,276) do not sum to the 5,283 hearings printed. The brief uses the figures as printed.</li>
            <li>The report lists {fmtInt(40506)} Agent Portal filings but does not state how they map onto its “Online Protest” row.</li>
            <li>In the certified-values workbook, the {cert.year_flags.filter((f) => f.flag.startsWith('Every cell')).map((f) => f.year).join(' and ')} sheets are exact copies of the prior year's sheet.</li>
            <li>The 2019–2022 sheets contain hand-typed “=base+supplement” formula cells; in 2020–2022 and 2026, {cert.anomalies.filter((a) => a.district_code).length} district rows have component values that do not sum to the sheet's <em>Market</em> column. The headline uses the <em>Market</em> column; the per-row gaps are listed below.</li>
            <li>The full parcel-level data export was not used; no owner, address or parcel identifiers appear anywhere in this brief.</li>
          </ul>
          <details className="table-toggle">
            <summary>Show the {cert.anomalies.length} workbook anomalies flagged at build</summary>
            <div className="table-wrap">
              <table className="data">
                <thead><tr><th scope="col">Year</th><th scope="col">District</th><th scope="col">Note</th></tr></thead>
                <tbody>
                  {cert.anomalies.map((a, i) => (
                    <tr key={i}><td>{a.year}</td><td style={{ textAlign: 'left' }}>{a.district_name ?? '(whole sheet)'}</td><td style={{ textAlign: 'left', whiteSpace: 'normal' }}>{a.note}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      </div>

      <details className="table-toggle" style={{ marginTop: '2rem' }}>
        <summary>Show the full annual-report transcription with page citations ({tx.length} values)</summary>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th scope="col">Metric</th><th scope="col">Year</th><th scope="col">Value</th><th scope="col">Page</th><th scope="col">Table</th></tr></thead>
            <tbody>
              {tx.map((r, i) => (
                <tr key={i}><td>{r.metric_label}</td><td className="num">{r.year}</td><td className="num">{fmtInt(Number(r.value))}</td><td className="num">{r.source_page}</td><td style={{ textAlign: 'left' }}>{r.source_table}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <p className="small muted" style={{ marginTop: '2rem' }}>
        Data artifacts generated {generated.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}. Pipeline, SQL and tests are in the <code>dashboard/pipeline</code> directory of this project.
      </p>
    </Section>
  )
}
