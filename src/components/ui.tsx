import { useEffect, useId, useState, type ReactNode } from 'react'

/* ---------- Section scaffolding ---------- */

export function Section({ id, num, title, lede, children }: { id: string; num: string; title: string; lede?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-h`}>
      <div className="wrap">
        <div className="section-head">
          <span className="num-label">{num}</span>
          <h2 id={`${id}-h`}>{title}</h2>
          {lede && <p className="lede">{lede}</p>}
        </div>
        {children}
      </div>
    </section>
  )
}

/* ---------- Inline definition / source note ----------
   A button that toggles an adjacent, accessible explanation. Keyboard-operable and
   readable on touch, unlike hover-only tooltips. */
export function Note({ label = 'source', children }: { label?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <>
      <button type="button" className="note" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} title="Show source and definition">
        {label}
      </button>
      {open && (
        <span id={id} role="note" className="note-pop" style={{ display: 'block' }}>
          {children}
        </span>
      )}
    </>
  )
}

/* ---------- Stat tile ---------- */
export function Stat({ label, value, sub, delta, note }: { label: string; value: string; sub?: ReactNode; delta?: string; note?: ReactNode }) {
  return (
    <div className="stat">
      <div className="label">{label}</div>
      <div className="value num">{value}</div>
      {delta && <div className="delta num">{delta}</div>}
      {sub && <div className="sub">{sub}</div>}
      {note && <div style={{ marginTop: '.35rem' }}><Note>{note}</Note></div>}
    </div>
  )
}

/* ---------- Figure with table fallback ---------- */
export interface Column<T> { key: string; label: string; render: (row: T) => ReactNode }

export function Figure<T>({ title, sub, caption, rows, columns, children, plotClass = '' }: {
  title: string
  sub?: ReactNode
  caption?: ReactNode
  rows: T[]
  columns: Column<T>[]
  children: ReactNode
  plotClass?: string
}) {
  const id = useId()
  return (
    <figure className="figure" aria-labelledby={`${id}-t`}>
      <div className="figure-head"><h3 id={`${id}-t`}>{title}</h3></div>
      {sub && <p className="sub">{sub}</p>}
      <div className={`plot ${plotClass}`}>{children}</div>
      {caption && <figcaption>{caption}</figcaption>}
      <details className="table-toggle">
        <summary>View the data as a table</summary>
        <div className="table-wrap">
          <table className="data">
            <thead><tr>{columns.map((c) => <th key={c.key} scope="col">{c.label}</th>)}</tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>{columns.map((c) => <td key={c.key} className="num">{c.render(r)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}

export function Legend({ items }: { items: { label: string; color: string; kind?: 'fill' | 'line' | 'hollow' }[] }) {
  return (
    <div className="legend" aria-hidden="true">
      {items.map((it) => (
        <span key={it.label}><span className={`sw ${it.kind ?? 'fill'}`} style={{ background: it.kind === 'hollow' ? undefined : it.color }} />{it.label}</span>
      ))}
    </div>
  )
}

/* ---------- Tooltip body shared by charts ---------- */
export function TipBox({ title, rows, note }: { title: ReactNode; rows: { k: string; v: string; color?: string }[]; note?: ReactNode }) {
  return (
    <div className="tip" role="status">
      <div className="t">{title}</div>
      {rows.map((r) => (
        <div className="row" key={r.k}>
          <span className="k">{r.color && <span className="sw" style={{ background: r.color }} />}{r.k}</span>
          <span className="num">{r.v}</span>
        </div>
      ))}
      {note && <div className="note">{note}</div>}
    </div>
  )
}

/* ---------- Read CSS tokens so Recharts (inline SVG attrs) follows the theme ---------- */
export function useTokens() {
  const read = () => {
    const cs = getComputedStyle(document.documentElement)
    const g = (n: string) => cs.getPropertyValue(n).trim()
    return {
      s1: g('--series-1'), s2: g('--series-2'), s3: g('--series-3'), s4: g('--series-4'), s5: g('--series-5'), s6: g('--series-6'),
      ink: g('--ink'), ink2: g('--ink-2'), ink3: g('--ink-3'), rule: g('--rule-soft'), surface: g('--surface'), muted: g('--muted-mark'),
    }
  }
  const [t, setT] = useState(read)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const h = () => setT(read())
    mq.addEventListener('change', h)
    const mo = new MutationObserver(h)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => { mq.removeEventListener('change', h); mo.disconnect() }
  }, [])
  return t
}

export function useReducedMotion() {
  const [r, setR] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const h = () => setR(mq.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])
  return r
}
