import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Brief, ProtestDerived, ProtestYear } from '../lib/data'
import { fmtInt, fmtPct, fmtPctChange, fmtSigned } from '../lib/format'
import { Figure, Legend, Note, Section, Stat, TipBox, useTokens } from '../components/ui'
import { axisProps, gridProps, kFmt, margin } from '../components/chart'

export function Hearings({ brief }: { brief: Brief }) {
  const t = useTokens()
  const p = brief.protests.data
  const rows = p.by_year.map((y) => ({ ...y, ...p.derived.find((d) => d.year === y.year)! })) as (ProtestYear & ProtestDerived)[]
  const chg = Object.fromEntries(p.change_2024_2025.map((c) => [c.metric, c]))
  const y25 = rows[4]
  const y24 = rows[3]
  const types = [
    { key: 'residential', label: 'Residential' }, { key: 'commercial', label: 'Commercial' }, { key: 'bpp', label: 'Business personal property' },
    { key: 'land', label: 'Land' }, { key: 'agricultural', label: 'Agricultural' }, { key: 'exemptions', label: 'Exemptions' },
  ] as const
  const typeRows = types.map((tp) => ({ label: tp.label, v2024: y24[tp.key], v2025: y25[tp.key], change: chg[tp.key].change, pct: chg[tp.key].change_pct, share: chg[tp.key].share_of_total_protest_increase }))

  return (
    <Section
      id="hearings"
      num="04 · Resolution"
      title="Formal ARB hearings more than doubled"
      lede={
        <>
          Most protests never reach a formal Appraisal Review Board hearing. But in 2025 formal hearings rose {fmtPctChange(chg.arb_hearings.change_pct, 0)} to {fmtInt(y25.arb_hearings)}, and the
          number ending in a value change rose {fmtPctChange(chg.arb_value_change.change_pct, 0)}. Informal hearings, where most protests are resolved, grew {fmtPctChange(chg.informal_hearings.change_pct, 0)}.
        </>
      }
    >
      <div className="stats">
        <Stat label="ARB hearings, 2025" value={fmtInt(y25.arb_hearings)} delta={`${fmtSigned(chg.arb_hearings.change)} · ${fmtPctChange(chg.arb_hearings.change_pct)}`} sub={`${fmtInt(y24.arb_hearings)} in 2024`} note={<>Annual report p. 24, “Appraisal Review Board (ARB) — Hearings.” Formal hearings before a citizen ARB panel, as distinct from informal meetings with WCAD staff.</>} />
        <Stat label="Value-change decisions" value={fmtInt(y25.arb_value_change)} delta={`${fmtSigned(chg.arb_value_change.change)} · ${fmtPctChange(chg.arb_value_change.change_pct)}`} sub={`${fmtInt(y24.arb_value_change)} in 2024`} note={<>Annual report p. 24, “Value Change.” Count of hearings whose order changed the appraised value in either direction; the report does not give the direction or amount.</>} />
        <Stat label="Hearings ending in a value change" value={fmtPct(y25.arb_value_change_share)} delta={`${fmtPct(y24.arb_value_change_share)} in 2024`} sub="Value change ÷ hearings" note={<>Computed in DuckDB (<code>arb_value_change_share</code>). For 2025 the report's Value Change (2,414) and Dismissals – No Value Change (2,862) rows sum to 5,276, seven fewer than the 5,283 hearings shown; the share uses the hearings row as printed.</>} />
        <Stat label="Informal hearings, 2025" value={fmtInt(y25.informal_hearings)} delta={`${fmtSigned(chg.informal_hearings.change)} · ${fmtPctChange(chg.informal_hearings.change_pct)}`} sub={`${fmtPct(y25.informal_hearings_per_protest, 0)} of protests`} note={<>Annual report p. 23, “Scheduling — Informal Hearings.” Informal meetings between the appellant and WCAD staff that precede a formal ARB hearing.</>} />
      </div>

      <div className="two-col">
        <Figure
          title="Formal ARB hearings by outcome"
          sub={<>Value change vs. dismissal / no value change. <Note>Annual report p. 24. Outcome rows sum to hearings for 2021–2024; 2025 is seven short (documented in Methodology).</Note></>}
          rows={rows}
          columns={[
            { key: 'y', label: 'Year', render: (r) => r.year },
            { key: 'h', label: 'Hearings', render: (r) => fmtInt(r.arb_hearings) },
            { key: 'v', label: 'Value change', render: (r) => fmtInt(r.arb_value_change) },
            { key: 'n', label: 'No change / dismissed', render: (r) => fmtInt(r.arb_no_change) },
            { key: 's', label: 'Value-change share', render: (r) => fmtPct(r.arb_value_change_share) },
          ]}
          caption="Hearing volume is volatile: 2022 was also a high year. Read 2025 against the full series, not just 2024."
        >
          <ResponsiveContainer>
            <BarChart data={rows} margin={margin} barCategoryGap="28%">
              <CartesianGrid {...gridProps(t)} />
              <XAxis dataKey="year" {...axisProps(t)} />
              <YAxis {...axisProps(t)} tickFormatter={kFmt} width={40} />
              <Tooltip cursor={{ fill: t.rule, opacity: 0.4 }} content={({ active, payload }) => {
                if (!active || !payload?.length) return null
                const r = payload[0].payload as ProtestYear & ProtestDerived
                return <TipBox title={`${r.year}`} rows={[
                  { k: 'Value change', v: fmtInt(r.arb_value_change), color: t.s1 },
                  { k: 'No change / dismissed', v: fmtInt(r.arb_no_change), color: t.s2 },
                  { k: 'Hearings', v: fmtInt(r.arb_hearings) },
                  { k: 'Value-change share', v: fmtPct(r.arb_value_change_share) },
                ]} />
              }} />
              <Bar dataKey="arb_value_change" name="Value change" stackId="h" fill={t.s1} stroke={t.surface} strokeWidth={2} isAnimationActive={false} />
              <Bar dataKey="arb_no_change" name="No change / dismissed" stackId="h" fill={t.s2} stroke={t.surface} strokeWidth={2} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                <LabelList dataKey="arb_value_change_share" position="top" formatter={(v) => fmtPct(Number(v), 0)} style={{ fill: t.ink2, fontSize: 12 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Figure>

        <Figure
          title="Protests by property type, 2024 vs 2025"
          sub={<>Residential protests account for almost all of the net increase. <Note>Annual report p. 23, “Protest By Property Type.” The six categories sum to Total Protests in every year (checked at build). Share of increase = category change ÷ total change; categories that fell have negative shares.</Note></>}
          rows={typeRows}
          columns={[
            { key: 'l', label: 'Property type', render: (r) => r.label },
            { key: 'a', label: '2024', render: (r) => fmtInt(r.v2024) },
            { key: 'b', label: '2025', render: (r) => fmtInt(r.v2025) },
            { key: 'c', label: 'Change', render: (r) => fmtSigned(r.change) },
            { key: 'p', label: 'Change %', render: (r) => fmtPctChange(r.pct) },
            { key: 's', label: 'Share of net increase', render: (r) => fmtPct(r.share) },
          ]}
          caption={<>Residential: {fmtSigned(chg.residential.change)} ({fmtPctChange(chg.residential.change_pct)}). Land protests fell by {fmtInt(Math.abs(chg.land.change))}; commercial rose by {fmtInt(chg.commercial.change)}.</>}
        >
          <ResponsiveContainer>
            <BarChart data={typeRows} layout="vertical" margin={{ ...margin, left: 8, right: 64 }} barCategoryGap="22%" barGap={2}>
              <CartesianGrid {...gridProps(t)} horizontal={false} vertical />
              <XAxis type="number" {...axisProps(t)} tickFormatter={kFmt} />
              <YAxis type="category" dataKey="label" {...axisProps(t)} width={120} interval={0} tick={{ fill: t.ink3, fontSize: 11 }} />
              <Tooltip cursor={{ fill: t.rule, opacity: 0.4 }} content={({ active, payload }) => {
                if (!active || !payload?.length) return null
                const r = payload[0].payload as (typeof typeRows)[number]
                return <TipBox title={r.label} rows={[{ k: '2024', v: fmtInt(r.v2024), color: t.muted }, { k: '2025', v: fmtInt(r.v2025), color: t.s1 }, { k: 'Change', v: `${fmtSigned(r.change)} (${fmtPctChange(r.pct)})` }]} />
              }} />
              <Bar dataKey="v2024" name="2024" fill={t.muted} radius={[0, 4, 4, 0]} isAnimationActive={false} />
              <Bar dataKey="v2025" name="2025" fill={t.s1} radius={[0, 4, 4, 0]} isAnimationActive={false}>
                <LabelList dataKey="change" position="right" formatter={(v) => fmtSigned(Number(v))} style={{ fill: t.ink2, fontSize: 11 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Figure>
      </div>
      <Legend items={[{ label: 'Value change', color: t.s1 }, { label: 'No change / dismissed', color: t.s2 }, { label: '2024 (grey)', color: t.muted }, { label: '2025 (blue)', color: t.s1 }]} />
    </Section>
  )
}
