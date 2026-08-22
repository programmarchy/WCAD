import { Bar, BarChart, CartesianGrid, LabelList, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'recharts'
import type { Brief, RatioCategory } from '../lib/data'
import { fmtDollarsCompact, fmtInt, fmtRatio } from '../lib/format'
import { Figure, Note, Section, useTokens, TipBox } from '../components/ui'
import { axisProps, gridProps, margin } from '../components/chart'

const HEADLINE = ['A', 'E', 'F1']

export function RatioStudy({ brief }: { brief: Brief }) {
  const t = useTokens()
  const cats = brief.ratio.data.categories
  const calculated = cats.filter((c) => c.cod !== null && c.category_code !== 'OVERALL')
  const overall = cats.find((c) => c.category_code === 'OVERALL')
  const a = cats.find((c) => c.category_code === 'A')!
  const e = cats.find((c) => c.category_code === 'E')!
  const f1 = cats.find((c) => c.category_code === 'F1')!
  const pct = (v: number | null) => (v === null ? 'n/c' : `${v.toFixed(2)}%`)

  return (
    <Section
      id="ratio"
      num="06 · Comptroller ratio study"
      title="How the state measured WCAD's 2024 appraisal level and uniformity"
      lede={
        <>
          Every two years the Texas Comptroller compares appraisal-district values with market evidence. For 2024, Williamson's median ratio was {fmtRatio(overall?.median_ratio)} overall,
          with single-family homes at {fmtRatio(a.median_ratio)}. Uniformity varied widely by class: the coefficient of dispersion was {fmtRatio(a.cod)} for single-family homes and {fmtRatio(e.cod)} for rural non-qualified land.
        </>
      }
    >
      <div className="two-col">
        <div className="prose">
          <h3>Reading the three measures</h3>
          <dl className="defs">
            <dt>Median level of appraisal (ratio)</dt>
            <dd>The middle value of appraised value ÷ sale price (or independent appraisal) across the sample. A ratio near 1.00 means appraisals are close to market value on the whole; below 1.00 means values tend to sit under the market. It says nothing about any individual property.</dd>
            <dt>Coefficient of dispersion (COD)</dt>
            <dd>How far individual ratios typically stray from the median, in percent. Lower is generally more uniform — similar properties are appraised more consistently relative to each other. Uniformity is a separate question from level: a class can be close to 1.00 on median and still widely dispersed.</dd>
            <dt>Price-related differential (PRD)</dt>
            <dd>Mean ratio ÷ weighted mean ratio. Values above roughly 1.03 suggest lower-priced property is appraised at a higher ratio than higher-priced property; below about 0.98 suggests the reverse.</dd>
            <dt>Why sample size matters</dt>
            <dd>Single-family homes had {fmtInt(a.sample_n)} ratios; rural non-qualified had {fmtInt(e.sample_n)} and commercial real {fmtInt(f1.sample_n)}. The Comptroller itself notes that statistical measures may not be reliable when the sample is small, and it does not calculate measures for classes with too few ratios (shown as “n/c”). Rural and commercial property is also far more heterogeneous than tract housing, so higher dispersion is partly expected.</dd>
          </dl>
          <p className="small muted">
            This brief deliberately avoids “grading” these figures. Industry standards (IAAO) publish target ranges that differ by property class and market, and the Comptroller's own use of the study is to test school-district values for state funding, not to rank districts.
          </p>
        </div>

        <div>
          <Figure
            title="Coefficient of dispersion by property class, 2024"
            sub={<>Classes for which the Comptroller calculated a result. Lower is generally more uniform. <Note>Texas Comptroller, 2024 Appraisal District Ratio Study, Williamson CAD (246), “Coefficient of Dispersion” column. Study results last updated Aug. 31, 2025. Retrieved {brief.meta.data.sources.find((s) => s.id === 'comptroller_ratio_2024')?.retrieved}.</Note></>}
            rows={calculated}
            columns={[
              { key: 'c', label: 'Class', render: (r) => `${r.category_code}. ${r.category_label}` },
              { key: 'n', label: 'Ratios', render: (r) => fmtInt(r.sample_n) },
              { key: 'cod', label: 'COD', render: (r) => fmtRatio(r.cod) },
            ]}
            plotClass="short"
          >
            <ResponsiveContainer>
              <BarChart data={calculated} layout="vertical" margin={{ ...margin, right: 48 }} barCategoryGap="30%">
                <CartesianGrid {...gridProps(t)} horizontal={false} vertical />
                <XAxis type="number" {...axisProps(t)} domain={[0, 25]} />
                <YAxis type="category" dataKey="category_label" {...axisProps(t)} width={130} interval={0} tick={{ fill: t.ink3, fontSize: 11 }} tickFormatter={(v: string) => titleCase(v)} />
                <Tooltip cursor={{ fill: t.rule, opacity: 0.4 }} content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const r = payload[0].payload as RatioCategory
                  return <TipBox title={`${r.category_code}. ${titleCase(r.category_label)}`} rows={[{ k: 'COD', v: fmtRatio(r.cod), color: t.s1 }, { k: 'Median ratio', v: fmtRatio(r.median_ratio) }, { k: 'Ratios in sample', v: fmtInt(r.sample_n) }]} note="Small samples limit interpretation." />
                }} />
                <Bar dataKey="cod" name="COD" fill={t.s1} radius={[0, 4, 4, 0]} isAnimationActive={false}
                  shape={(raw: unknown) => { const props = raw as { x?: number; y?: number; width?: number; height?: number; payload?: RatioCategory }; return (
                    <rect x={props.x} y={props.y} width={props.width} height={props.height} rx={4} fill={HEADLINE.includes(props.payload?.category_code ?? '') ? t.s1 : t.muted} />
                  ) }}>
                  <LabelList dataKey="cod" position="right" formatter={(v) => Number(v).toFixed(2)} style={{ fill: t.ink2, fontSize: 11 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Figure>

          <Figure
            title="Median level of appraisal by class, 2024"
            sub={<>1.00 = appraised value equals market evidence on median. Dots, not bars: the axis starts at 0.80, so bar lengths would exaggerate small differences. <Note>Same source, “Median Level of Appraisal” column. The reference line marks 1.00.</Note></>}
            rows={calculated}
            columns={[
              { key: 'c', label: 'Class', render: (r) => `${r.category_code}. ${r.category_label}` },
              { key: 'm', label: 'Median ratio', render: (r) => fmtRatio(r.median_ratio) },
              { key: 'prd', label: 'PRD', render: (r) => fmtRatio(r.prd) },
            ]}
            plotClass="short"
          >
            <ResponsiveContainer>
              <ScatterChart margin={{ ...margin, right: 48 }}>
                <CartesianGrid {...gridProps(t)} horizontal={false} vertical />
                <XAxis type="number" dataKey="median_ratio" {...axisProps(t)} domain={[0.8, 1.1]} ticks={[0.8, 0.9, 1.0, 1.1]} tickFormatter={(v: number) => v.toFixed(2)} />
                <YAxis type="category" dataKey="category_label" {...axisProps(t)} width={130} interval={0} tick={{ fill: t.ink3, fontSize: 11 }} tickFormatter={(v: string) => titleCase(v)} allowDuplicatedCategory={false} reversed />
                <ZAxis range={[90, 90]} />
                <ReferenceLine x={1} stroke={t.ink3} strokeWidth={1} />
                <Tooltip cursor={{ stroke: t.rule }} content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const r = payload[0].payload as RatioCategory
                  return <TipBox title={`${r.category_code}. ${titleCase(r.category_label)}`} rows={[{ k: 'Median ratio', v: fmtRatio(r.median_ratio), color: t.s1 }, { k: 'PRD', v: fmtRatio(r.prd) }, { k: 'Within ±10% of median', v: pct(r.pct_within_10) }]} />
                }} />
                <Scatter data={calculated} name="Median ratio" isAnimationActive={false}
                  shape={(raw: unknown) => { const p = raw as { cx?: number; cy?: number; payload?: RatioCategory }; return <circle cx={p.cx} cy={p.cy} r={6} fill={HEADLINE.includes(p.payload?.category_code ?? '') ? t.s1 : t.muted} stroke={t.surface} strokeWidth={2} /> }}>
                  <LabelList dataKey="median_ratio" position="right" offset={10} formatter={(v) => Number(v).toFixed(2)} style={{ fill: t.ink2, fontSize: 11 }} />
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </Figure>
        </div>
      </div>

      <div className="figure">
        <div className="figure-head"><h3>Full 2024 ratio-study worksheet for Williamson CAD</h3></div>
        <p className="sub">All categories as published. “n/c” = not calculated by the Comptroller (fewer than five ratios, or category too small relative to total value). Highlighted rows are the three classes discussed above.</p>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr><th scope="col">Category</th><th scope="col">Ratios</th><th scope="col">CAD reported value</th><th scope="col">Median ratio</th><th scope="col">COD</th><th scope="col">Within ±10%</th><th scope="col">Within ±25%</th><th scope="col">PRD</th></tr>
            </thead>
            <tbody>
              {cats.map((r) => (
                <tr key={r.category_code} style={HEADLINE.includes(r.category_code) ? { background: 'var(--surface-2)' } : undefined}>
                  <td>{r.category_code === 'OVERALL' ? 'Overall' : `${r.category_code}. ${titleCase(r.category_label)}`}</td>
                  <td className="num">{fmtInt(r.sample_n)}</td>
                  <td className="num">{fmtDollarsCompact(r.cad_reported_value, 2)}</td>
                  <td className="num">{fmtRatio(r.median_ratio)}</td>
                  <td className="num">{fmtRatio(r.cod)}</td>
                  <td className="num">{pct(r.pct_within_10)}</td>
                  <td className="num">{pct(r.pct_within_25)}</td>
                  <td className="num">{fmtRatio(r.prd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Section>
  )
}

const LABELS: Record<string, string> = {
  'SINGLE-FAMILY RESIDENCES': 'Single-family residences', 'MULTI-FAMILY RESIDENCES': 'Multi-family residences', 'VACANT LOTS': 'Vacant lots',
  'COLONIA LOTS': 'Colonia lots', 'FARM/RANCH IMP': 'Farm/ranch improvements', 'RURAL-NON-QUAL': 'Rural non-qualified', 'COMMERCIAL REAL': 'Commercial real',
  'INDUSTRIAL REAL': 'Industrial real', 'OIL, GAS, MINERALS': 'Oil, gas, minerals', 'UTILITIES': 'Utilities', 'COMMERCIAL PERSONAL': 'Commercial personal',
  'INDUSTRIAL PERSONAL': 'Industrial personal', 'OTHER PERSONAL': 'Other personal', 'RESIDENTIAL INVENTORY': 'Residential inventory', 'SPECIAL INVENTORY': 'Special inventory',
}
function titleCase(s: unknown) {
  const k = String(s ?? '').trim().toUpperCase()
  return LABELS[k] ?? String(s ?? '')
}
