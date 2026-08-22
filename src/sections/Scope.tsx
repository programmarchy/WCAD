import { Section } from '../components/ui'

export function Scope({ sosUrl }: { sosUrl: string }) {
  return (
    <Section
      id="scope"
      num="08 · What the board does"
      title="What an appraisal-district director can and cannot do"
      lede={
        <>
          The board of directors governs the district; it does not value property. Texas law lists the board's duties, and every director signs an acknowledgment of them
          (Texas Secretary of State form 2-68, Tax Code §6.0302).
        </>
      }
    >
      <div className="scope-grid">
        <div className="scope-card">
          <h3>The board oversees</h3>
          <ul>
            <li>Hiring and evaluating the <strong>chief appraiser</strong>, who runs the district day to day.</li>
            <li>Adopting the district's <strong>annual operating budget</strong> after public notice and hearing.</li>
            <li>Approving the biennial <strong>reappraisal plan</strong> that governs how and when property is revalued.</li>
            <li><strong>Contracts, purchasing and policies</strong>, following local-government purchasing law.</li>
            <li>An annual independent <strong>financial audit</strong>.</li>
            <li>Policies for <strong>reasonable public access</strong> to the board, complaint procedures, and the taxpayer liaison officer.</li>
            <li>Appointing and, where grounds arise, removing <strong>Appraisal Review Board</strong> members, and the agricultural advisory board.</li>
          </ul>
        </div>
        <div className="scope-card">
          <h3>The board does not</h3>
          <ul>
            <li><strong>Appraise individual properties</strong> or review the value of any specific property. That is the chief appraiser's staff.</li>
            <li><strong>Hear individual protests.</strong> Protests go to the independent Appraisal Review Board, whose members are citizens, not district employees.</li>
            <li><strong>Set tax rates.</strong> Rates and tax bills are set by the taxing units — county, cities, school districts and special districts — not the appraisal district.</li>
            <li>Direct the outcome of any appraisal, protest, or exemption decision.</li>
          </ul>
          <p className="small muted" style={{ marginTop: '.75rem', marginBottom: 0 }}>
            The acknowledgment form states it plainly: “the board does not appraise property or review the value of individual properties … tax rates and tax burdens are determined by applicable taxing jurisdictions, not the appraisal district board of directors.”{' '}
            <a href={sosUrl} target="_blank" rel="noopener noreferrer">Form 2-68 (PDF)</a>
          </p>
        </div>
      </div>
    </Section>
  )
}
