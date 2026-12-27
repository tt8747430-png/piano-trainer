import { describe, expect, it } from 'vitest'
import { clearAbove } from './clear-above'
import type { ScoreLayout } from './layout'

const EMPTY: ScoreLayout = {
  width: 400,
  height: 100,
  staffTop: 40,
  staffBottom: 72,
  measures: [],
  staves: {},
  onsets: [],
}
const NUMBER = { left: 100, right: 110, height: 10 }
const rest = (left: number, top: number, bottom: number) => ({
  staff: 'treble' as const,
  tick: 0,
  left,
  right: left + 10,
  top,
  bottom,
})

describe('clearAbove', () => {
  it('leaves a number where nothing is in its way', () => {
    expect(clearAbove(EMPTY, NUMBER, 28, 2)).toBe(28)
    expect(clearAbove({ ...EMPTY, rests: [rest(200, 10, 60)] }, NUMBER, 28, 2)).toBe(28)
    expect(clearAbove({ ...EMPTY, rests: [rest(100, 44, 60)] }, NUMBER, 28, 2)).toBe(28)
  })

  it('lifts it over what it would touch, one thing after another', () => {
    const layout = { ...EMPTY, rests: [rest(104, 6, 14), rest(96, 20, 60)] }
    expect(clearAbove(layout, NUMBER, 28, 2)).toBe(4)
  })

  it('stays under a slur that passes high above, and rises over one it would touch', () => {
    const slur = (y: number) => ({
      id: 'slur',
      staff: 'treble' as const,
      tick: 0,
      kind: 'slur',
      left: 0,
      right: 210,
      top: y,
      bottom: 60,
      arc: [
        { x: 0, y: 60 },
        { x: 70, y },
        { x: 140, y },
        { x: 210, y: 60 },
      ] as const,
    })
    expect(clearAbove({ ...EMPTY, marks: [slur(-40)] }, NUMBER, 28, 2)).toBe(28)
    expect(clearAbove({ ...EMPTY, marks: [slur(12)] }, NUMBER, 28, 2)).toBeCloseTo(22, 0)
  })
})
