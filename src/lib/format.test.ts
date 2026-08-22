import { describe, expect, it } from 'vitest'
import { fmtDollarsCompact, fmtInt, fmtPct, fmtPctChange, fmtRatio, fmtSigned } from './format'

describe('format helpers', () => {
  it('formats integers with separators', () => {
    expect(fmtInt(106418)).toBe('106,418')
    expect(fmtInt(null)).toBe('—')
  })
  it('formats fractions as percentages', () => {
    expect(fmtPct(0.2346907993966818)).toBe('23.5%')
    expect(fmtPct(0.358, 0)).toBe('36%')
  })
  it('signs percent changes', () => {
    expect(fmtPctChange(0.2346907993966818)).toBe('+23.5%')
    expect(fmtPctChange(-0.341)).toBe('-34.1%')
  })
  it('signs integer changes', () => {
    expect(fmtSigned(20228)).toBe('+20,228')
    expect(fmtSigned(-24256)).toBe('−24,256')
  })
  it('compacts dollars', () => {
    expect(fmtDollarsCompact(187383375022)).toBe('$187.4B')
    expect(fmtDollarsCompact(18164136159)).toBe('$18.2B')
  })
  it('marks not-calculated ratios', () => {
    expect(fmtRatio(null)).toBe('n/c')
    expect(fmtRatio(0.96)).toBe('0.96')
  })
})
