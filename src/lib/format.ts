/** Consistent number formatting for the whole brief. */
const intFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export function fmtInt(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return '—'
  return intFmt.format(Math.round(n))
}

/** Fraction (0.235) -> "23.5%". */
export function fmtPct(frac: number | null | undefined, digits = 1): string {
  if (frac === null || frac === undefined || Number.isNaN(frac)) return '—'
  return `${(frac * 100).toFixed(digits)}%`
}

/** Signed percent change: 0.235 -> "+23.5%". */
export function fmtPctChange(frac: number | null | undefined, digits = 1): string {
  if (frac === null || frac === undefined || Number.isNaN(frac)) return '—'
  const s = (frac * 100).toFixed(digits)
  return frac > 0 ? `+${s}%` : `${s}%`
}

/** Signed integer change: 20228 -> "+20,228". */
export function fmtSigned(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return '—'
  const s = intFmt.format(Math.abs(Math.round(n)))
  return n > 0 ? `+${s}` : n < 0 ? `−${s}` : s
}

/** Dollars in compact units: 1.87e11 -> "$187.4B". */
export function fmtDollarsCompact(n: number | null | undefined, digits = 1): string {
  if (n === null || n === undefined || Number.isNaN(n)) return '—'
  const abs = Math.abs(n)
  if (abs >= 1e12) return `$${(n / 1e12).toFixed(digits)}T`
  if (abs >= 1e9) return `$${(n / 1e9).toFixed(digits)}B`
  if (abs >= 1e6) return `$${(n / 1e6).toFixed(digits)}M`
  return `$${intFmt.format(n)}`
}

export function fmtRatio(n: number | null | undefined, digits = 2): string {
  if (n === null || n === undefined || Number.isNaN(n)) return 'n/c'
  return n.toFixed(digits)
}
