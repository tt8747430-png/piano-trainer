import { expect, it } from 'vitest'
import type { ScoreLayout } from '@/shared/ui/score'
import { signTargets } from './printed'

const layout: ScoreLayout = {
  width: 200,
  height: 200,
  staffTop: 100,
  staffBottom: 132,
  staves: { bass: { top: 100, bottom: 132 } },
  measures: [
    { startTick: 0, ticks: 1, x: 0, width: 100, notes: 30 },
    { startTick: 1, ticks: 1, x: 100, width: 100, notes: 110 },
  ],
  signs: [{ kind: 'clef', staff: 'bass', measure: 1, left: 84, right: 96, top: 98, bottom: 134 }],
  onsets: [],
}

it('covers a clef change that stands before its bar line', () => {
  const [target] = signTargets(layout, [11, 12])
  expect(target?.printed).toEqual({ kind: 'clef', bar: 12, staff: 'bass' })
  expect(target?.box.left).toBeLessThanOrEqual(84)
  expect(target?.box.right).toBeGreaterThanOrEqual(96)
})
