import { describe, expect, it } from 'vitest'
import { dynamicsLineShifts } from './svg-dynamics-line'

const SPACE = 100

describe('dynamicsLineShifts', () => {
  it('lines a dynamic, its hairpin and the dynamic it reaches up on the lowest of them', () => {
    const shifts = dynamicsLineShifts(
      [
        { left: 0, right: 0, baseline: 1000 },
        { left: 200, right: 900, baseline: 1150 },
        { left: 1000, right: 1000, baseline: 1100 },
      ],
      SPACE,
    )
    expect(shifts).toEqual([150, 0, 50])
  })

  it('keeps marks more than 16 spaces apart on lines of their own', () => {
    const shifts = dynamicsLineShifts(
      [
        { left: 0, right: 100, baseline: 1000 },
        { left: 100 + 16 * SPACE + 1, right: 2000, baseline: 1200 },
      ],
      SPACE,
    )
    expect(shifts).toEqual([0, 0])
  })

  it('chains marks in the order they stand, wherever they were listed', () => {
    const shifts = dynamicsLineShifts(
      [
        { left: 1200, right: 1200, baseline: 900 },
        { left: 0, right: 1000, baseline: 1000 },
      ],
      SPACE,
    )
    expect(shifts).toEqual([100, 0])
  })
})
