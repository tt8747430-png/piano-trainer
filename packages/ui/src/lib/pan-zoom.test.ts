import { describe, expect, it } from 'vitest'
import { fitWidth, glideAfter, panBy } from './pan-zoom'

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

describe('panBy', () => {
  const phone = { width: 402, height: 640 }
  const view = fitWidth(content, PAGE, phone)
  const pages = { left: DESK, width: PAGE, height: content.height }

  it('stops where the last page ends and where the first begins', () => {
    const end = panBy(view, 0, -9000, pages, phone)
    expect(end.y + content.height * end.zoom).toBeCloseTo(phone.height - 16)
    expect(panBy(end, 0, 9000, pages, phone).y).toBeCloseTo(16)
  })

  it('keeps a page as wide as the screen from slipping sideways', () => {
    expect(panBy(view, 40, -100, pages, phone).x).toBeCloseTo(view.x)
    expect(panBy(view, -40, -100, pages, phone).x).toBeCloseTo(view.x)
  })

  it('moves a small page anywhere it stays whole', () => {
    const small = { x: 100, y: 100, zoom: 0.2 }
    const moved = panBy(small, 9000, 9000, { ...pages, height: 1000 }, phone)
    expect(moved.x + (DESK + PAGE) * small.zoom).toBeCloseTo(phone.width - 16)
    expect(moved.y + 1000 * small.zoom).toBeCloseTo(phone.height - 16)
  })

  it('never jumps when the view already stands past the end', () => {
    const past = { ...view, y: -5000 }
    expect(panBy(past, 0, -10, pages, phone).y).toBe(-5000)
    expect(panBy(past, 0, 10, pages, phone).y).toBe(-4990)
  })
})

describe('glideAfter', () => {
  it('goes on the way the finger went, slower and slower, and comes to rest', () => {
    const steps = [0, 100, 200, 400].map((ms) => glideAfter(1, ms))
    expect(steps[0]).toBe(0)
    expect((steps[1] ?? 0) - (steps[0] ?? 0)).toBeGreaterThan((steps[2] ?? 0) - (steps[1] ?? 0))
    expect(glideAfter(-1, 200)).toBeCloseTo(-(steps[2] ?? 0))
    expect(glideAfter(1, 5000)).toBeCloseTo(glideAfter(1, 6000), 0)
  })
})
