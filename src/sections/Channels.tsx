import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Brief, ProtestDerived, ProtestYear } from '../lib/data'
import { fmtInt, fmtPct, fmtPctChange, fmtSigned } from '../lib/format'
import { Figure, Legend, Note, Section, Stat, TipBox, useTokens } from '../components/ui'
import { axisProps, gridProps, kFmt, margin } from '../components/chart'

export function Channels({ brief }: { brief: Brief }) {
  const t = useTokens()
  const p = brief.protests.data
  const rows = p.by_year.map((y) => ({ ...y, ...p.derived.find((d) => d.year === y.year)! })) as (ProtestYear & ProtestDerived)[]
  const chg = Object.fromEntries(p.change_2024_2025.map((c) => [c.metric, c]))
  const y25 = rows[4]
  const y24 = rows[3]

  return (
    <Section
      id="channels"
      num="03 · Filing channel"
      title="Online filing went from 14% to 53% of protests in one year"
      lede={
        <>
          WCAD's annual report attributes the jump in online counts to the 2025 Agent Portal, which is available only to tax agents. Online protests rose by {fmtInt(chg.online.change)};
          non-online protests fell by {fmtInt(Math.abs(chg.non_online.change))}. The report separately lists {fmtInt(y25.agent_portal_filings ?? 0)} Agent Portal filings for 2025.
        </>
      }
    >
      <div className="stats">
        <Stat label="Online protests, 2025" value={fmtInt(y25.online)} delta={`${fmtSigned(chg.online.change)} · ${fmtPctChange(chg.online.change_pct, 0)}`} sub={`${fmtPct(y24.online_share, 0)} → ${fmtPct(y25.online_share, 0)} of all protests`} note={<>Annual report p. 25, “Online Protest.” Share computed in DuckDB.</>} />
        <Stat label="Non-online protests, 2025" value={fmtInt(y25.non_online)} delta={`${fmtSigned(chg.non_online.change)} · ${fmtPctChange(chg.non_online.change_pct, 0)}`} sub={`${fmtPct(y24.non_online_share, 0)} → ${fmtPct(y25.non_online_share, 0)} of all protests`} note={<>Annual report p. 25, “Non-Online Protest.” Includes mail, in-person and other non-web filings as classified by WCAD.</>} />
        <Stat label="Agent Portal filings, 2025" value={fmtInt(y25.agent_portal_filings)} sub="First year of the portal" note={<>Annual report p. 26, “Protests – Agent Portal Site*: Filed By Tax Agent.” The report does not state how this figure maps onto the p. 25 “Online Protest” row, so it is shown separately rather than reconciled.</>} />
        <Stat label="Settlement offers, 2025" value={fmtInt(y25.settlement_offers)} delta={`${fmtSigned(chg.settlement_offers.change)} · ${fmtPctChange(chg.settlement_offers.change_pct)}`} sub="Accepted online, closing the appeal" note={<>Annual report p. 25: “The settlement offer count represents where the appellant accepted and closed out appeal online.” Counted as its own channel in the report's table.</>} />
      </div>

      <Figure
        title="Protests by filing channel"
        sub={<>Non-online, online, and accepted settlement offers, as tabulated in the annual report. <Note>Annual report p. 25, “Property Appeals Results.” The three rows sum to Total Protest in every year (checked at build).</Note></>}
        rows={rows}
        columns={[
          { key: 'y', label: 'Year', render: (r) => r.year },
          { key: 'n', label: 'Non-online', render: (r) => fmtInt(r.non_online) },
          { key: 'o', label: 'Online', render: (r) => fmtInt(r.online) },
          { key: 's', label: 'Settlement offers', render: (r) => fmtInt(r.settlement_offers) },
          { key: 't', label: 'Total', render: (r) => fmtInt(r.total_protests) },
          { key: 'os', label: 'Online share', render: (r) => fmtPct(r.online_share) },
        ]}
        caption={
          <>
            <strong>Caution:</strong> in the annual report's accounting, “settlement offer” is a third channel alongside online and non-online — the three rows sum to the total. Settlement offers
            are appeals closed online when the appellant accepted an offer, so “online” here undercounts total web interaction by that amount. The report also does not say whether the
            {' '}{fmtInt(y25.agent_portal_filings)} Agent Portal filings are all included in the {fmtInt(y25.online)} online protests.
          </>
        }
        plotClass="tall"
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
                { k: 'Non-online', v: `${fmtInt(r.non_online)} (${fmtPct(r.non_online_share, 0)})`, color: t.s1 },
                { k: 'Online', v: `${fmtInt(r.online)} (${fmtPct(r.online_share, 0)})`, color: t.s2 },
                { k: 'Settlement offers', v: `${fmtInt(r.settlement_offers)} (${fmtPct(r.settlement_share)})`, color: t.s3 },
                { k: 'Total', v: fmtInt(r.total_protests) },
              ]} note={r.year === 2025 ? 'Agent Portal launched; 40,506 portal filings reported separately.' : undefined} />
            }} />
            <Bar dataKey="non_online" name="Non-online" stackId="c" fill={t.s1} stroke={t.surface} strokeWidth={2} isAnimationActive={false} />
            <Bar dataKey="online" name="Online" stackId="c" fill={t.s2} stroke={t.surface} strokeWidth={2} isAnimationActive={false} />
            <Bar dataKey="settlement_offers" name="Settlement offers" stackId="c" fill={t.s3} stroke={t.surface} strokeWidth={2} radius={[4, 4, 0, 0]} isAnimationActive={false}>
              <LabelList dataKey="online_share" position="top" formatter={(v) => `${fmtPct(Number(v), 0)} online`} style={{ fill: t.ink2, fontSize: 12 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Figure>
      <Legend items={[{ label: 'Non-online', color: t.s1 }, { label: 'Online', color: t.s2 }, { label: 'Settlement offers', color: t.s3 }]} />
    </Section>
  )
}
