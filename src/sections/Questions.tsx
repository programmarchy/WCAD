import { Section } from '../components/ui'

const QUESTIONS = [
  {
    q: 'What explains protest growth beyond the portal and channel shift?',
    a: 'The public data shows who filed and through which channel, not why. A director could ask for protest counts alongside notice-value changes, sales activity, and agent-represented account counts, so that convenience effects can be separated from valuation disagreement.',
  },
  {
    q: 'What service-capacity and resolution-time measures accompany volume growth?',
    a: 'Informal hearings rose 27% and formal ARB hearings 111% in one year. The annual report gives counts but not elapsed time to resolution, staff hours per protest, ARB panel utilisation, or the cost of temporary staff. Those are budget-relevant measures the board approves each year.',
  },
  {
    q: 'Why is rural non-qualified dispersion higher, and how much does property heterogeneity explain?',
    a: 'A COD of 21.5 on 177 ratios versus 7.6 on 3,670 single-family ratios may reflect genuine heterogeneity, thin sales evidence, or model limits. A director could ask how the reappraisal plan treats rural land, what sales are available, and whether the next study is expected to move.',
  },
  {
    q: 'Can public aggregate dashboards show initial-to-certified changes and outcomes by class without exposing owners?',
    a: 'The certified workbook and annual report are aggregates already. Publishing notice-to-certified value changes, protest outcomes, and settlement rates by property class and year — as aggregates — would let the public see the appeal system working without naming any owner.',
  },
  {
    q: 'What measures evaluate CAMA/data quality, model governance, vendors, and customer experience?',
    a: 'The workbook itself shows how hard consistent public data is: duplicated year sheets, hand-typed formula cells, and component columns that do not reconcile to totals. A director could ask what quality controls apply to published data, how valuation models are reviewed, how vendor contracts (such as the appeal-portal vendor) are evaluated, and what customer-experience metrics are tracked.',
  },
]

export function Questions() {
  return (
    <Section
      id="questions"
      num="07 · Oversight questions"
      title="Questions a responsible director would ask"
      lede="None of the figures above is evidence of a problem on its own. Each one suggests a question that a board member, exercising the oversight role described in section 08, could reasonably put to the chief appraiser in public session."
    >
      <ol className="q-list">
        {QUESTIONS.map((item) => (
          <li key={item.q}>
            <div>
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}
