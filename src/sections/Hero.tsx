import type { Brief } from '../lib/data'
import { fmtInt, fmtPct, fmtPctChange, fmtSigned, fmtDollarsCompact } from '../lib/format'
import { Note, Stat } from '../components/ui'

export function Hero({ brief }: { brief: Brief }) {
  const p = brief.protests.data
  const d25 = p.derived.find((d) => d.year === 2025)!
  const d24 = p.derived.find((d) => d.year === 2024)!
  const y25 = p.by_year.find((d) => d.year === 2025)!
  const chg = Object.fromEntries(p.change_2024_2025.map((c) => [c.metric, c]))
  const cv = brief.certified.data.county_by_year
  const latest = cv[cv.length - 1]
  const prev = cv[cv.length - 2]
  const meta = brief.meta.data

  return (
    <header className="hero">
      <div className="wrap hero-grid">
        <div className="reveal">
          <div className="kicker">Williamson Appraisal Data Brief · Built {meta.build_date}</div>
          <h1>Protests rose 23.5% in 2025. The filing channel changed even more.</h1>
          <p className="dek">
            Williamson Central Appraisal District logged {fmtInt(y25.total_protests)} protests in 2025, up {fmtInt(chg.total_protests.change)} from 2024.
            Most of the net increase came through tax-agent filings, in the same year WCAD launched an Agent Portal for online filing.
            What the public data can and cannot tell us about why is the subject of this brief.
          </p>
          <p className="disclaimer">Independent analysis of public data. Not affiliated with WCAD. Aggregates only — no owner names, parcels, or individual values.</p>
        </div>
        <div className="reveal">
          <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '.75rem', textTransform: 'uppercase', letterSpacing: '.14em', color: 'var(--ink-3)' }}>What changed, 2024 → 2025</h3>
          <div className="stats hero-stats">
            <Stat label="Total protests" value={fmtInt(y25.total_protests)} delta={`${fmtSigned(chg.total_protests.change)} · ${fmtPctChange(chg.total_protests.change_pct)}`} sub={`${fmtPct(d24.protest_to_notice_ratio)} → ${fmtPct(d25.protest_to_notice_ratio)} of notices`} />
            <Stat label="Agent-filed share of increase" value={fmtPct(chg.agent_filed.share_of_total_protest_increase)} delta={`${fmtSigned(chg.agent_filed.change)} agent · ${fmtSigned(chg.owner_filed.change)} owner`} sub="Coincided with the Agent Portal launch" />
            <Stat label="Online protests" value={fmtInt(y25.online)} delta={`${fmtSigned(chg.online.change)} · ${fmtPctChange(chg.online.change_pct, 0)}`} sub={`${fmtPct(d24.online_share, 0)} → ${fmtPct(d25.online_share, 0)} of protests`} />
            <Stat label="Certified market value, 2026" value={fmtDollarsCompact(latest.total_market)} delta={`${fmtPctChange(latest.total_market_change_pct)} vs ${prev.year}`} sub={`${fmtInt(latest.n_properties)} properties across ${latest.districts} school districts`} />
          </div>
          <div className="small muted">
            Sources: WCAD 2025 Annual Report (pp. 23–26); WCAD Certified Values 1999–2026 workbook. Retrieved {meta.sources[0].retrieved}.{' '}
            <Note label="how to read">
              Percent changes compare appraisal year 2025 with 2024 as printed in the annual report. The 2026 certified value is the
              county-wide sum of the school-district rows in WCAD's workbook (reported <em>Market</em> column). Calculation notes are in the Methodology section.
            </Note>
          </div>
        </div>
      </div>
    </header>
  )
}
