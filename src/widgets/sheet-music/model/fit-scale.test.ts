import { describe, expect, it } from 'vitest'
import { SHEET_SCALE, systemFit } from './fit-scale'

describe('systemFit', () => {
  it('draws a line down a short sheet small enough to show its system whole, its labels over it', () => {
    const fit = systemFit({ room: 178, natural: 202, labels: 44 })
    expect(fit).toBeLessThan(1)
    expect(44 + 202 * fit).toBeCloseTo(178)
  })

  it('is no larger than its width allows, nor than its own size', () => {
    expect(systemFit({ room: 900, natural: 202, labels: 44 })).toBe(1)
    expect(systemFit({ room: 900, natural: 202, labels: 44, most: 0.8 })).toBe(0.8)
  })

  it('never draws it smaller than a panorama’s least, nor before the sheet is measured', () => {
    expect(systemFit({ room: 178, natural: 400, labels: 44 })).toBe(SHEET_SCALE.min)
    expect(systemFit({ room: 0, natural: 202, labels: 44, most: 0.9 })).toBe(0.9)
  })
})
