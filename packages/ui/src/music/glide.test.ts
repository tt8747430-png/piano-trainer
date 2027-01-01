import { describe, expect, it } from 'vitest'
import { flickSpeed, glideAfter } from './glide'

const path = (...points: readonly (readonly [x: number, at: number])[]) =>
  points.map(([x, at]) => ({ x, y: 0, at }))

describe('flickSpeed', () => {
  it.each([
    ['a quick flick', path([0, 0], [30, 20], [60, 40]), 50, { x: 1.5, y: 0 }],
    ['a flick whose finger then rested', path([0, 0], [60, 40]), 200, null],
    ['a slow drag', path([0, 0], [4, 40]), 45, null],
    ['one point alone', path([10, 0]), 5, null],
  ])('reads %s', (_, points, now, speed) => {
    expect(flickSpeed(points, now)).toEqual(speed)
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
