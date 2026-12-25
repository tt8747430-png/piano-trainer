import { describe, expect, it } from 'vitest'
import { fitWidth } from './pan-zoom'

const PAGE = 794
const DESK = 24
const content = { width: PAGE + 2 * DESK, height: 3000 }

describe('fitWidth', () => {
  it.each([360, 780, 964, 1700])(
    'leaves the same margin on both sides of a page in %i px',
    (width) => {
      const { x, zoom } = fitWidth(content, PAGE, { width, height: 800 })
      const left = x + DESK * zoom
      const right = width - (left + PAGE * zoom)
      expect(left).toBeCloseTo(right)
      expect(left).toBeGreaterThanOrEqual(15.99)
    },
  )

  it('starts music laid out in one line at its beginning', () => {
    expect(fitWidth({ width: 9000, height: 300 }, undefined, { width: 964, height: 800 }).x).toBe(
      16,
    )
  })
})
