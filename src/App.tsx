import { useEffect, useState } from 'react'
import { loadBrief, type Brief } from './lib/data'
import { Hero } from './sections/Hero'
import { LeadQuestion } from './sections/LeadQuestion'
import { ProtestWorkload } from './sections/ProtestWorkload'
import { WhoFiled } from './sections/WhoFiled'
import { Channels } from './sections/Channels'
import { Hearings } from './sections/Hearings'
import { CertifiedValues } from './sections/CertifiedValues'
import { RatioStudy } from './sections/RatioStudy'
import { Questions } from './sections/Questions'
import { Scope } from './sections/Scope'
import { Methodology } from "./sections/Methodology"
import { ErrorBoundary } from "./components/ErrorBoundary"

const NAV = [
  ['workload', 'Workload'], ['who', 'Who filed'], ['channels', 'Channels'], ['hearings', 'Resolution'],
  ['values', 'Certified values'], ['ratio', 'Ratio study'], ['questions', 'Questions'], ['scope', 'Board scope'], ['methodology', 'Methodology'],
]

export default function App() {
  const [brief, setBrief] = useState<Brief | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => { loadBrief().then(setBrief).catch((e: Error) => setError(e.message)) }, [])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="masthead">
        <div className="wrap">
          <div className="brand"><span className="kicker">Independent analysis · Not affiliated with WCAD</span>Williamson Appraisal Data Brief</div>
          <nav className="nav" aria-label="Sections">{NAV.map(([id, l]) => <a key={id} href={`#${id}`}>{l}</a>)}</nav>
        </div>
      </div>
      <main id="main">
        {error && <div className="wrap loading" role="alert">Could not load data: {error}. Run <code>npm run data</code> to generate <code>public/data</code>.</div>}
        {!brief && !error && <div className="wrap loading" aria-live="polite">Loading public data…</div>}
        {brief && (
          <>
            <ErrorBoundary name="Summary"><Hero brief={brief} /></ErrorBoundary>
            <LeadQuestion />
            <ErrorBoundary name="Workload"><ProtestWorkload brief={brief} /></ErrorBoundary>
            <ErrorBoundary name="Who filed"><WhoFiled brief={brief} /></ErrorBoundary>
            <ErrorBoundary name="Channels"><Channels brief={brief} /></ErrorBoundary>
            <ErrorBoundary name="Resolution"><Hearings brief={brief} /></ErrorBoundary>
            <ErrorBoundary name="Certified values"><CertifiedValues brief={brief} /></ErrorBoundary>
            <ErrorBoundary name="Ratio study"><RatioStudy brief={brief} /></ErrorBoundary>
            <Questions />
            <Scope sosUrl={brief.meta.data.sources.find((s) => s.id === 'sos_board_duties')?.url ?? '#'} />
            <ErrorBoundary name="Methodology"><Methodology brief={brief} /></ErrorBoundary>
          </>
        )}
      </main>
      <footer>
        <div className="wrap">
          Independent analysis of public data. Not affiliated with Williamson Central Appraisal District. Figures are aggregates as published by WCAD and the Texas Comptroller;
          this brief does not assess any individual property's value and makes no allegation about the district's conduct.
        </div>
      </footer>
    </>
  )
}
