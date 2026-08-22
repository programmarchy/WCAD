import { CAMPAIGN_QUESTIONS } from '../data/questions'

const SNAPSHOT_QUESTION = CAMPAIGN_QUESTIONS[0]

export function LeadQuestion() {
  return (
    <section className="lead-question" aria-labelledby="lead-question-h">
      <div className="wrap">
        <span className="num-label">A campaign question</span>
        <h2 id="lead-question-h">{SNAPSHOT_QUESTION.q}</h2>
        <p>{SNAPSHOT_QUESTION.a}</p>
        <div className="question-links">
          <a className="question-cta" href="./questions/">Read all campaign questions →</a>
          <span className="source-links">
            Sources:{' '}
            {SNAPSHOT_QUESTION.sources?.map((source, index) => (
              <span key={source.url}>
                {index > 0 && ' · '}
                <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a>
              </span>
            ))}
          </span>
        </div>
      </div>
    </section>
  )
}
