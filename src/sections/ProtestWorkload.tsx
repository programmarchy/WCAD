import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Brief, ProtestDerived, ProtestYear } from '../lib/data'
import { fmtInt, fmtPct, fmtPctChange, fmtSigned } from '../lib/format'
import { Figure, Note, Section, TipBox, useTokens } from '../components/ui'
import { axisProps, gridProps, kFmt, margin } from '../components/chart'

export function ProtestWorkload({ brief }: { brief: Brief }) {
  const t = useTokens()
  const p = brief.protests.data
  const rows = p.by_year.map((y) => ({ ...y, ...p.derived.find((d) => d.year === y.year)! })) as (ProtestYear & ProtestDerived)[]
  const last = rows[rows.length - 1]
  const first = rows[0]

  return (
    <Section
      id="workload"
      num="01 · Protest workload"
      title="Five years of protests and notices"
      lede={
        <>
          Appraisal notices grew {fmtPctChange(last.notices / first.notices - 1, 0)} from 2021 to 2025. Protests grew {fmtPctChange(last.total_protests / first.total_protests - 1, 0)}.
          The share of notices that draw a protest has moved between {fmtPct(Math.min(...rows.map((r) => r.protest_to_notice_ratio)))} and {fmtPct(Math.max(...rows.map((r) => r.protest_to_notice_ratio)))}.
        </>
      }
    >
      <div className="two-col">
        <Figure
          title="Total protests by appraisal year"
          sub={<>Count of protests filed with WCAD. <Note>WCAD 2025 Annual Report, p. 23, “General Appeal Statistics — Total Protests.” The report describes a protest as an appeal filed with the county Appraisal Review Board by a property owner or their agent.</Note></>}
          rows={rows}
          columns={[
            { key: 'y', label: 'Year', render: (r) => r.year },
            { key: 'n', label: 'Notices mailed', render: (r) => fmtInt(r.notices) },
            { key: 'p', label: 'Total protests', render: (r) => fmtInt(r.total_protests) },
            { key: 'c', label: 'Change', render: (r) => fmtSigned(r.protests_change) },
            { key: 'pc', label: 'Change %', render: (r) => fmtPctChange(r.protests_change_pct) },
          ]}
          caption={<>Year-over-year: {rows.slice(1).map((r) => `${r.year} ${fmtPctChange(r.protests_change_pct)}`).join(' · ')}.</>}
        >
          <ResponsiveContainer>
            <BarChart data={rows} margin={margin} barCategoryGap="28%">
              <CartesianGrid {...gridProps(t)} />
              <XAxis dataKey="year" {...axisProps(t)} />
              <YAxis {...axisProps(t)} tickFormatter={kFmt} width={40} />
              <Tooltip
                cursor={{ fill: t.rule, opacity: 0.4 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const r = payload[0].payload as ProtestYear & ProtestDerived
                  return <TipBox title={`${r.year}`} rows={[
                    { k: 'Total protests', v: fmtInt(r.total_protests), color: t.s1 },
                    { k: 'Notices mailed', v: fmtInt(r.notices) },
                    { k: 'Protests per notice', v: fmtPct(r.protest_to_notice_ratio) },
                    { k: 'Change vs prior year', v: r.protests_change == null ? '—' : `${fmtSigned(r.protests_change)} (${fmtPctChange(r.protests_change_pct)})` },
                  ]} />
                }}
              />
              <Bar dataKey="total_protests" name="Total protests" fill={t.s1} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                <LabelList dataKey="total_protests" position="top" formatter={(v) => fmtInt(Number(v))} style={{ fill: t.ink2, fontSize: 12 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Figure>

        <Figure
          title="Protests as a share of notices mailed"
          sub={<>Total protests ÷ appraisal notices mailed. <Note>Computed in DuckDB (<code>protest_derived.protest_to_notice_ratio</code>) from the annual report's “Appraisal Notices Mailed” and “Total Protests” rows (p. 23). Notices are a proxy for the number of accounts that could be protested; the ratio is not a protest rate per property owner.</Note></>}
          rows={rows}
          columns={[
            { key: 'y', label: 'Year', render: (r) => r.year },
            { key: 'n', label: 'Notices', render: (r) => fmtInt(r.notices) },
            { key: 'p', label: 'Protests', render: (r) => fmtInt(r.total_protests) },
            { key: 'r', label: 'Protests ÷ notices', render: (r) => fmtPct(r.protest_to_notice_ratio) },
          ]}
          caption="Notices grew slowly (+0.8% in 2025) while protests jumped, so the ratio moved from 29.2% to 35.8% in a single year."
        >
          <ResponsiveContainer>
            <LineChart data={rows} margin={margin}>
              <CartesianGrid {...gridProps(t)} />
              <XAxis dataKey="year" {...axisProps(t)} />
              <YAxis {...axisProps(t)} domain={[0.2, 0.4]} tickFormatter={(v: number) => `${Math.round(v * 100)}%`} width={40} />
              <Tooltip
                cursor={{ stroke: t.rule }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const r = payload[0].payload as ProtestYear & ProtestDerived
                  return <TipBox title={`${r.year}`} rows={[
                    { k: 'Protests ÷ notices', v: fmtPct(r.protest_to_notice_ratio), color: t.s1 },
                    { k: 'Protests', v: fmtInt(r.total_protests) },
                    { k: 'Notices', v: fmtInt(r.notices) },
                  ]} />
                }}
              />
              <Line type="monotone" dataKey="protest_to_notice_ratio" name="Protests ÷ notices" stroke={t.s1} strokeWidth={2} dot={{ r: 4, fill: t.surface, strokeWidth: 2 }} activeDot={{ r: 6 }} isAnimationActive={false}>
                <LabelList dataKey="protest_to_notice_ratio" position="top" formatter={(v) => fmtPct(Number(v))} style={{ fill: t.ink2, fontSize: 12 }} offset={10} />
              </Line>
            </LineChart>
          </ResponsiveContainer>
        </Figure>
      </div>
    </Section>
  )
}
