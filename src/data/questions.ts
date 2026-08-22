export interface CampaignQuestion {
  q: string
  a: string
  sources?: { label: string; url: string }[]
}

export const CAMPAIGN_QUESTIONS: CampaignQuestion[] = [
  {
    q: 'If WCAD updates public data during protest season, why can’t taxpayers see dated snapshots of resolved comparable-property outcomes before their own hearings?',
    a: 'WCAD describes some public tables as updated daily and taxing-unit reports as updated weekly from April through July, then monthly from September through March. But its public historical appraisal rolls are certification-time files, not an archived sequence of same-year protest decisions. A director could ask WCAD to publish privacy-safe, dated snapshots of initial notice value, current value, protest status and outcome, property characteristics, and market area—so taxpayers can evaluate comparable outcomes without proving the same pattern from scratch.',
    sources: [
      { label: 'WCAD data downloads', url: 'https://www.wcad.org/data-downloads/' },
      { label: 'WCAD entity update schedule', url: 'https://www.wcad.org/entity-portal/' },
      { label: 'WCAD historical certification files', url: 'https://www.wcad.org/historical-data/' },
    ],
  },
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
    a: 'The certified workbook and annual report are aggregates already. Publishing notice-to-certified value changes, protest outcomes, and settlement rates by property class and year—as aggregates—would let the public see the appeal system working without naming any owner.',
  },
  {
    q: 'What measures evaluate CAMA/data quality, model governance, vendors, and customer experience?',
    a: 'The workbook itself shows how hard consistent public data is: duplicated year sheets, hand-typed formula cells, and component columns that do not reconcile to totals. A director could ask what quality controls apply to published data, how valuation models are reviewed, how vendor contracts (such as the appeal-portal vendor) are evaluated, and what customer-experience metrics are tracked.',
  },
]
