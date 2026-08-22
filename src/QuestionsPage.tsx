import { CAMPAIGN_QUESTIONS } from './data/questions'

export default function QuestionsPage() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="masthead">
        <div className="wrap">
          <a className="brand brand-link" href="../">
            <span className="kicker">Independent analysis · Not affiliated with WCAD</span>
            Williamson Appraisal Data Brief
          </a>
          <nav className="nav" aria-label="Pages"><a href="../">← Data brief</a></nav>
        </div>
      </div>
      <main id="main">
        <section className="questions-page" aria-labelledby="questions-page-h">
          <div className="wrap">
            <div className="section-head">
              <span className="num-label">Campaign questions</span>
              <h1 id="questions-page-h">Questions a responsible director would ask</h1>
              <p className="lede">
                Public data should lead to better questions, not predetermined accusations. These are practical oversight questions for the chief appraiser and public board meetings; directors do not appraise individual properties or decide protests.
              </p>
            </div>
            <ol className="q-list">
              {CAMPAIGN_QUESTIONS.map((item) => (
                <li key={item.q}>
                  <div>
                    <h2>{item.q}</h2>
                    <p>{item.a}</p>
                    {item.sources && (
                      <p className="question-sources">
                        Sources:{' '}
                        {item.sources.map((source, index) => (
                          <span key={source.url}>
                            {index > 0 && ' · '}
                            <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a>
                          </span>
                        ))}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          Independent analysis of public data. Not affiliated with Williamson Central Appraisal District. These questions concern governance and transparency, not the value or disposition of any individual property.
        </div>
      </footer>
    </>
  )
}
