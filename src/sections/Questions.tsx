import { Section } from '../components/ui'
import { CAMPAIGN_QUESTIONS } from '../data/questions'

export function Questions() {
  return (
    <Section
      id="questions"
      num="07 · Oversight questions"
      title="Questions a responsible director would ask"
      lede={<>None of the figures above is evidence of a problem on its own. Each one suggests a question that a board member could reasonably put to the chief appraiser in public session. <a href="./questions/">Open the dedicated campaign-questions page →</a></>}
    >
      <ol className="q-list">
        {CAMPAIGN_QUESTIONS.map((item) => (
          <li key={item.q}>
            <div>
              <h3>{item.q}</h3>
              <p>{item.a}</p>
              {item.sources && <p className="question-sources">Sources: {item.sources.map((source, index) => <span key={source.url}>{index > 0 && ' · '}<a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></span>)}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}
