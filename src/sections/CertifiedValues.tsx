import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Brief, CountyYear, DistrictLatest } from '../lib/data'
import { fmtDollarsCompact, fmtInt, fmtPct, fmtPctChange } from '../lib/format'
import { Figure, Legend, Note, Section, Stat, TipBox, useTokens } from '../components/ui'
import { axisProps, gridProps, margin } from '../components/chart'

export function CertifiedValues({ brief }: { brief: Brief }) {
  const t = useTokens()
  const c = brief.certified.data
  const rows = c.county_by_year
  const latest = rows[rows.length - 1]
  const first = rows[0]
  const y2020 = rows.find((r) => r.year === 2020)!
  const dup = rows.filter((r) => r.duplicate_of_prior_year).map((r) => r.year)
  const districts = c.district_latest.filter((d) => d.total_market > 0).slice(0, 16)
  const cagr = Math.pow(latest.total_market / first.total_market, 1 / (latest.year - first.year)) - 1

  return (
    <Section
      id="values"
      num="05 · Certified values"
      title="Twenty-eight years of certified market value"
      lede={
        <>
          WCAD's certified values workbook reports the county's value by school district from 1999 to 2026. Summed across districts, certified market value grew from {fmtDollarsCompact(first.total_market)} to {fmtDollarsCompact(latest.total_market)},
          about {fmtPct(cagr)} a year compounded. Since 2020 it has grown {fmtPctChange(latest.total_market / y2020.total_market - 1, 0)}, most of it in the single year 2022.
        </>
      }
    >
      <div className="stats">
        <Stat label={`Certified market value, ${latest.year}`} value={fmtDollarsCompact(latest.total_market)} delta={`${fmtPctChange(latest.total_market_change_pct)} vs ${latest.year - 1}`} sub="Sum of school-district rows" note={<>Workbook sheet “{latest.year}”, column <em>Market</em>, summed over the 16 standard ISD rows. Chapter 313 sub-rows for Taylor ISD are excluded to avoid double counting.</>} />
        <Stat label={`Taxable value, ${latest.year}`} value={fmtDollarsCompact(latest.taxable_reported)} sub={`${fmtPct((latest.taxable_reported ?? 0) / latest.total_market, 0)} of market value`} note={<>Workbook column <em>Taxable</em> (present 2020–2026 only). Taxable value is market value less exemptions, special-use (agricultural) valuations, and homestead-cap adjustments, as reported for school-district purposes.</>} />
        <Stat label={`Properties, ${latest.year}`} value={fmtInt(latest.n_properties)} delta={`${fmtInt(y2020.n_properties)} in 2020`} sub="Counted across ISD rows" note={<>Workbook column <em>Number of Properties</em> (present from 2003). A property in more than one ISD may be counted in each.</>} />
        <Stat label="Largest single-year change" value="+49.0%" delta="2021 → 2022" sub="Market value" note={<>2021: {fmtDollarsCompact(rows.find((r) => r.year === 2021)!.total_market)}; 2022: {fmtDollarsCompact(rows.find((r) => r.year === 2022)!.total_market)}. Computed in DuckDB (<code>total_market_change_pct</code>).</>} />
      </div>

      <Figure
        title="County certified market value by year, 1999–2026"
        sub={<>Sum of school-district rows in WCAD's workbook. <Note>1999–2019: sum of the ten value components (LandHS, LandNHS, AgMkt, TimMkt, ExemptAgMkt, ImpHS, ImpNHS, PersonalValue, MineralValue, AutoValue) — the workbook's own “Total Market” formula. 2020–2026: the sheet's explicit <em>Market</em> column, which reconciles exactly to the component sum in 2023–2025 but not in 2020–2022 or 2026 (see Methodology). Hollow markers: {dup.join(' and ')} are cell-for-cell duplicates of the prior year's sheet in the source workbook and should not be read as “no change.”</Note></>}
        rows={rows}
        columns={[
          { key: 'y', label: 'Year', render: (r) => r.year },
          { key: 'm', label: 'Market value', render: (r) => fmtDollarsCompact(r.total_market, 2) },
          { key: 'c', label: 'Change', render: (r) => fmtPctChange(r.total_market_change_pct) },
          { key: 'n', label: 'Properties', render: (r) => fmtInt(r.n_properties) },
          { key: 'b', label: 'Basis', render: (r) => r.total_market_basis },
          { key: 'f', label: 'Flag', render: (r) => (r.duplicate_of_prior_year ? 'duplicate of prior-year sheet' : '') },
        ]}
        caption={<>Values are nominal dollars, not adjusted for inflation, and reflect certified totals at the time of each year's certification (supplements are folded in where the workbook's own formulas add them). The 2008 sheet shows a −14.9% drop and a fall in property count; the workbook gives no note, and this brief does not adjust it.</>}
        plotClass="tall"
      >
        <ResponsiveContainer>
          <LineChart data={rows} margin={{ ...margin, right: 32 }}>
            <CartesianGrid {...gridProps(t)} />
            <XAxis dataKey="year" {...axisProps(t)} ticks={[1999, 2004, 2009, 2014, 2019, 2024, 2026]} />
            <YAxis {...axisProps(t)} tickFormatter={(v: number) => `$${v / 1e9}B`} width={56} />
            <Tooltip cursor={{ stroke: t.rule }} content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const r = payload[0].payload as CountyYear
              return <TipBox title={`${r.year}`} rows={[
                { k: 'Market value', v: fmtDollarsCompact(r.total_market, 2), color: t.s1 },
                { k: 'Change', v: fmtPctChange(r.total_market_change_pct) },
                { k: 'Properties', v: fmtInt(r.n_properties) },
                { k: 'Basis', v: r.total_market_basis === 'reported Market column' ? 'Market column' : 'component sum' },
              ]} note={r.duplicate_of_prior_year ? 'Sheet is a duplicate of the prior year in the source workbook.' : undefined} />
            }} />
            <Line type="monotone" dataKey="total_market" name="Certified market value" stroke={t.s1} strokeWidth={2} isAnimationActive={false}
              dot={(raw: unknown) => {
                const props = raw as { cx?: number; cy?: number; payload?: CountyYear; key?: string | number | null }
                const d = props.payload?.duplicate_of_prior_year
                return <circle key={props.key ?? undefined} cx={props.cx} cy={props.cy} r={d ? 5 : 3.5} fill={d ? t.surface : t.s1} stroke={d ? t.muted : t.surface} strokeWidth={2} />
              }}
              activeDot={{ r: 6 }}>
              <LabelList dataKey="total_market" position="top" formatter={(v) => fmtDollarsCompact(Number(v), 0)} style={{ fill: t.ink2, fontSize: 11 }} offset={10}
                content={(props: { x?: number | string; y?: number | string; value?: number | string; index?: number }) => {
                  const i = props.index ?? -1
                  if (![0, 10, 21, 23, 27].includes(i)) return null
                  return <text x={Number(props.x)} y={Number(props.y) - 12} textAnchor="middle" fill={t.ink2} fontSize={11}>{fmtDollarsCompact(Number(props.value), 0)}</text>
                }} />
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </Figure>
      <Legend items={[{ label: 'Certified market value', color: t.s1, kind: 'line' }, { label: 'Duplicate-sheet year (source artifact)', color: t.muted, kind: 'hollow' }]} />

      <Figure
        title={`Market value by school district, ${latest.year}`}
        sub={<>Share of the county's certified market value. <Note>Workbook sheet “{latest.year}”, <em>Market</em> column, by ISD row. Share = district ÷ county sum. Districts with a tiny Williamson County footprint (Lexington, Burnet, Pflugerville) are shown for completeness.</Note></>}
        rows={districts}
        columns={[
          { key: 'd', label: 'School district', render: (r) => r.district_name },
          { key: 'm', label: 'Market value', render: (r) => fmtDollarsCompact(r.total_market, 2) },
          { key: 's', label: 'Share', render: (r) => fmtPct(r.share_of_county_market) },
          { key: 'n', label: 'Properties', render: (r) => fmtInt(r.n_properties) },
        ]}
        plotClass="tall"
      >
        <ResponsiveContainer>
          <BarChart data={districts} layout="vertical" margin={{ ...margin, right: 72 }} barCategoryGap="25%">
            <CartesianGrid {...gridProps(t)} horizontal={false} vertical />
            <XAxis type="number" {...axisProps(t)} tickFormatter={(v: number) => `$${v / 1e9}B`} />
            <YAxis type="category" dataKey="district_name" {...axisProps(t)} width={120} interval={0} tick={{ fill: t.ink3, fontSize: 11 }} />
            <Tooltip cursor={{ fill: t.rule, opacity: 0.4 }} content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const r = payload[0].payload as DistrictLatest
              return <TipBox title={r.district_name} rows={[{ k: 'Market value', v: fmtDollarsCompact(r.total_market, 2), color: t.s1 }, { k: 'Share of county', v: fmtPct(r.share_of_county_market) }, { k: 'Properties', v: fmtInt(r.n_properties) }]} />
            }} />
            <Bar dataKey="total_market" name="Market value" fill={t.s1} radius={[0, 4, 4, 0]} isAnimationActive={false}>
              <LabelList dataKey="share_of_county_market" position="right" formatter={(v) => fmtPct(Number(v), 0)} style={{ fill: t.ink2, fontSize: 11 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Figure>
    </Section>
  )
}
