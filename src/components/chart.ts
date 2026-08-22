/** Shared Recharts props so every chart reads as one system. */
export function axisProps(t: { ink3: string; rule: string }) {
  return {
    tick: { fill: t.ink3, fontSize: 12 },
    tickLine: false,
    axisLine: { stroke: t.rule },
  } as const
}

export function gridProps(t: { rule: string }) {
  return { stroke: t.rule, strokeDasharray: undefined, vertical: false } as const
}

export const margin = { top: 16, right: 24, bottom: 4, left: 8 }

/** Compact y-axis tick formatter: 106418 -> "106k". */
export function kFmt(n: number): string {
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(0)}B`
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(0)}M`
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(0)}k`
  return `${n}`
}
