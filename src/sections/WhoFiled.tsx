import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Brief, ProtestDerived, ProtestYear } from '../lib/data'
import { fmtInt, fmtPct, fmtPctChange, fmtSigned } from '../lib/format'
import { Figure, Legend, Note, Section, Stat, TipBox, useTokens } from '../components/ui'
import { axisProps, gridProps, kFmt, margin } from '../components/chart'

export function WhoFiled({ brief }: { brief: Brief }) {
  const t = useTokens()
  const p = brief.protests.data
  const rows = p.by_year.map((y) => ({ ...y, ...p.derived.find((d) => d.year === y.year)! })) as (ProtestYear & ProtestDerived)[]
  const chg = Object.fromEntries(p.change_2024_2025.map((c) => [c.metric, c]))
  const incRows = [
    { who: 'Agent-filed', change: chg.agent_filed.change, share: chg.agent_filed.share_of_total_protest_increase, pct: chg.agent_filed.change_pct, color: t.s2 },
    { who: 'Owner-filed', change: chg.owner_filed.change, share: chg.owner_filed.share_of_total_protest_increase, pct: chg.owner_filed.change_pct, color: t.s1 },
  ]

  return (
    <Section
      id="who"
      num="02 · Who filed"
      title="Agent filings drove most of the 2025 increase"
      lede={
        <>
          Of the {fmtInt(chg.total_protests.change)} additional protests in 2025, {fmtInt(chg.agent_filed.change)} ({fmtPct(chg.agent_filed.share_of_total_protest_increase)}) were filed by tax agents
          and {fmtInt(chg.owner_filed.change)} ({fmtPct(chg.owner_filed.share_of_total_protest_increase)}) by property owners. Agents have filed the majority of protests in every year shown.
        </>
      }
    >
      <div className="stats">
        <Stat label="Net increase, 2024→2025" value={fmtSigned(chg.total_protests.change)} delta={fmtPctChange(chg.total_protests.change_pct)} sub="Total protests" note={<>{fmtInt(chg.total_protests.v2025)} − {fmtInt(chg.total_protests.v2024)}. Annual report p. 23.</>} />
        <Stat label="Agent-filed increase" value={fmtSigned(chg.agent_filed.change)} delta={`${fmtPctChange(chg.agent_filed.change_pct)} · ${fmtPct(chg.agent_filed.share_of_total_protest_increase)} of net increase`} sub={`${fmtInt(chg.agent_filed.v2024)} → ${fmtInt(chg.agent_filed.v2025)}`} note={<>Share of increase = agent change ÷ total change = {fmtInt(chg.agent_filed.change)} ÷ {fmtInt(chg.total_protests.change)}. Owner + agent changes sum exactly to the total change (asserted in the pipeline).</>} />
        <Stat label="Owner-filed increase" value={fmtSigned(chg.owner_filed.change)} delta={`${fmtPctChange(chg.owner_filed.change_pct)} · ${fmtPct(chg.owner_filed.share_of_total_protest_increase)} of net increase`} sub={`${fmtInt(chg.owner_filed.v2024)} → ${fmtInt(chg.owner_filed.v2025)}`} note={<>Owner-filed protests grew faster in percentage terms (+25.1%) than agent-filed (+23.0%), from a much smaller base.</>} />
        <Stat label="Agent share of all protests, 2025" value={fmtPct(rows[4].agent_share)} delta={`${fmtPct(rows[0].agent_share)} in 2021`} sub="Agent-filed ÷ total" note={<>Annual report p. 23, “Protest by Appellant Type.” The annual report labels this category “Tax Agents”: representatives filing on an owner's behalf.</>} />
      </div>

      <div className="callout">
        <h4>Read this carefully</h4>
        <p>
          The 2025 increase <em>coincided</em> with WCAD's launch of an Agent Portal for online protest filing, and the portal clearly changed filing channels
          (see section 03). Agent-side volume accounted for {fmtPct(chg.agent_filed.share_of_total_protest_increase)} of the net increase. That decomposition describes
          <em> who</em> filed the additional protests; it does not isolate <em>why</em> they were filed. Market conditions, notice values, agent marketing, and
          filing convenience are all plausible contributors, and the public data here cannot separate them.
        </p>
      </div>

      <div className="two-col">
        <Figure
          title="Protests by who filed them"
          sub={<>Stacked: owner-filed and agent-filed protests. <Note>Annual report p. 23, “Protest by Appellant Type”: Property Owners and Tax Agents. The two rows sum to Total Protests in every year (checked at build).</Note></>}
          rows={rows}
          columns={[
            { key: 'y', label: 'Year', render: (r) => r.year },
            { key: 'o', label: 'Owner-filed', render: (r) => fmtInt(r.owner_filed) },
            { key: 'a', label: 'Agent-filed', render: (r) => fmtInt(r.agent_filed) },
            { key: 't', label: 'Total', render: (r) => fmtInt(r.total_protests) },
            { key: 's', label: 'Agent share', render: (r) => fmtPct(r.agent_share) },
          ]}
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
                  { k: 'Agent-filed', v: `${fmtInt(r.agent_filed)} (${fmtPct(r.agent_share)})`, color: t.s2 },
                  { k: 'Owner-filed', v: `${fmtInt(r.owner_filed)} (${fmtPct(r.owner_share)})`, color: t.s1 },
                  { k: 'Total', v: fmtInt(r.total_protests) },
                ]} />
              }} />
              <Bar dataKey="owner_filed" name="Owner-filed" stackId="a" fill={t.s1} stroke={t.surface} strokeWidth={2} isAnimationActive={false} />
              <Bar dataKey="agent_filed" name="Agent-filed" stackId="a" fill={t.s2} stroke={t.surface} strokeWidth={2} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                <LabelList dataKey="total_protests" position="top" formatter={(v) => fmtInt(Number(v))} style={{ fill: t.ink2, fontSize: 12 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Figure>

        <Figure
          title="Agent-filed share of protests"
          sub={<>Agent-filed ÷ total protests, by year. <Note>Computed in DuckDB (<code>protest_derived.agent_share</code>).</Note></>}
          rows={rows}
          columns={[
            { key: 'y', label: 'Year', render: (r) => r.year },
            { key: 's', label: 'Agent share', render: (r) => fmtPct(r.agent_share) },
            { key: 'os', label: 'Owner share', render: (r) => fmtPct(r.owner_share) },
          ]}
          caption="The agent share rose steadily through 2024 and held roughly flat in 2025 as both groups grew."
        >
          <ResponsiveContainer>
            <LineChart data={rows} margin={margin}>
              <CartesianGrid {...gridProps(t)} />
              <XAxis dataKey="year" {...axisProps(t)} />
              <YAxis {...axisProps(t)} domain={[0.5, 0.9]} tickFormatter={(v: number) => `${Math.round(v * 100)}%`} width={40} />
              <Tooltip cursor={{ stroke: t.rule }} content={({ active, payload }) => {
                if (!active || !payload?.length) return null
                const r = payload[0].payload as ProtestYear & ProtestDerived
                return <TipBox title={`${r.year}`} rows={[{ k: 'Agent share', v: fmtPct(r.agent_share), color: t.s2 }, { k: 'Agent-filed', v: fmtInt(r.agent_filed) }, { k: 'Total', v: fmtInt(r.total_protests) }]} />
              }} />
              <Line type="monotone" dataKey="agent_share" name="Agent share" stroke={t.s2} strokeWidth={2} dot={{ r: 4, fill: t.surface, strokeWidth: 2 }} activeDot={{ r: 6 }} isAnimationActive={false}>
                <LabelList dataKey="agent_share" position="top" formatter={(v) => fmtPct(Number(v))} style={{ fill: t.ink2, fontSize: 12 }} offset={10} />
              </Line>
            </LineChart>
          </ResponsiveContainer>
        </Figure>
      </div>
      <Legend items={[{ label: 'Owner-filed', color: t.s1 }, { label: 'Agent-filed', color: t.s2 }]} />

      <Figure
        title="Where the 2025 increase came from"
        sub={<>Change in protests, 2024 → 2025, by who filed. <Note>Agent: {fmtInt(chg.agent_filed.v2025)} − {fmtInt(chg.agent_filed.v2024)} = {fmtInt(chg.agent_filed.change)}. Owner: {fmtInt(chg.owner_filed.v2025)} − {fmtInt(chg.owner_filed.v2024)} = {fmtInt(chg.owner_filed.change)}. Shares are of the {fmtInt(chg.total_protests.change)} net increase.</Note></>}
        rows={incRows}
        columns={[
          { key: 'w', label: 'Filed by', render: (r) => r.who },
          { key: 'c', label: 'Change', render: (r) => fmtSigned(r.change) },
          { key: 'p', label: 'Change %', render: (r) => fmtPctChange(r.pct) },
          { key: 's', label: 'Share of net increase', render: (r) => fmtPct(r.share) },
        ]}
        plotClass="short"
      >
        <ResponsiveContainer>
          <BarChart data={incRows} layout="vertical" margin={{ ...margin, left: 24, right: 96 }} barCategoryGap="30%">
            <CartesianGrid {...gridProps(t)} horizontal={false} vertical />
            <XAxis type="number" {...axisProps(t)} tickFormatter={kFmt} />
            <YAxis type="category" dataKey="who" {...axisProps(t)} width={92} />
            <Tooltip cursor={{ fill: t.rule, opacity: 0.4 }} content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const r = payload[0].payload as (typeof incRows)[number]
              return <TipBox title={r.who} rows={[{ k: 'Change', v: fmtSigned(r.change), color: r.color }, { k: 'Share of net increase', v: fmtPct(r.share) }, { k: 'Growth', v: fmtPctChange(r.pct) }]} />
            }} />
            <Bar dataKey="change" name="Change" radius={[0, 4, 4, 0]} isAnimationActive={false} fill={t.s1}
              shape={(raw: unknown) => { const props = raw as { x?: number; y?: number; width?: number; height?: number; payload?: { color: string } }; return (
                <rect x={props.x} y={props.y} width={props.width} height={props.height} rx={4} fill={props.payload?.color} />
              ) }}>
              <LabelList dataKey="change" position="right" formatter={(v) => fmtSigned(Number(v))} style={{ fill: t.ink2, fontSize: 12 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Figure>
    </Section>
  )
}
