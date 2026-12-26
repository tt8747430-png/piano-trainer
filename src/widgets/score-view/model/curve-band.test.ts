import { describe, expect, it } from 'vitest'
import { curveBand } from './curve-band'

const ARC = [
  { x: 10, y: 50 },
  { x: 40, y: 10 },
  { x: 80, y: 10 },
  { x: 110, y: 50 },
] as const

const corners = (band: string) =>
  [...band.matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g)].map(([, x, y]) => ({
    x: Number(x),
    y: Number(y),
  }))

describe('curveBand', () => {
  it('follows the curve and leaves the notes under it free', () => {
    const band = corners(curveBand(ARC, { left: 0, top: 0, width: 120, height: 60 }, 6))
    const middle = band.filter(({ x }) => Math.abs(x - 60) < 1).map(({ y }) => y)
    expect(Math.min(...middle)).toBeCloseTo(14, 0)
    expect(Math.max(...middle)).toBeCloseTo(26, 0)
  })

  it('is measured from the corner of its box', () => {
    const [first] = corners(curveBand(ARC, { left: 4, top: 14, width: 112, height: 42 }, 6))
    expect(first?.x).toBeCloseTo(6, 0)
    expect(first?.y).toBeCloseTo(30, 0)
  })
})
