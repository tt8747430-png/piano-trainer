import { describe, expect, it } from 'vitest'
import { lineFit } from './line-fit'

describe('lineFit', () => {
  it('draws a line at Panorama’s size, a staff space of 8, where the sheet holds it whole', () => {
    expect(lineFit({ room: 600, staves: 2 })).toBe(0.8)
  })

  it('draws it smaller to fit a short sheet: its labels, tempo and staves in sight', () => {
    const fit = lineFit({ room: 200, staves: 2 })
    expect(fit).toBeLessThan(0.8)
    expect(44 + (202 + 32) * fit).toBeCloseTo(200)
  })

  it('keeps the verses under the tune in sight too (ADR 0097)', () => {
    const fit = lineFit({ room: 240, staves: 2, verses: 2 })
    expect(fit).toBeLessThan(lineFit({ room: 240, staves: 2 }))
    expect(44 + (202 + 2 * 22 + 32) * fit).toBeCloseTo(240)
  })

  it('draws it as small as the Player’s, its whole system over the keys, never smaller', () => {
    const fit = lineFit({ room: 142, staves: 2, natural: 266 })
    expect(fit).toBeLessThan(0.6)
    expect(lineFit({ room: 120, staves: 3 })).toBe(0.4)
  })

  it('fits the line as engraved where it is known: its notes far over or under its staves', () => {
    const fit = lineFit({ room: 220, staves: 2, natural: 266 })
    expect(44 + 266 * fit).toBeCloseTo(220)
    expect(fit).toBeLessThan(lineFit({ room: 220, staves: 2 }))
  })
})
