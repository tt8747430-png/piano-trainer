import { expect, it } from 'vitest'
import type { ScoreLayout } from '@/shared/ui/score'
import { headTargets, signTargets } from './printed'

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
  expect(target?.box.left).toBeLessThan(84)
  expect(target?.box.right).toBe(96)
})

const smallPiano: ScoreLayout = {
  width: 200,
  height: 120,
  staffTop: 40,
  staffBottom: 76,
  staves: { treble: { top: 40, bottom: 52 }, bass: { top: 64, bottom: 76 } },
  measures: [{ startTick: 0, ticks: 1, x: 40, width: 100, notes: 64 }],
  signs: (['treble', 'bass'] as const).flatMap((staff) => {
    const lines = staff === 'treble' ? { top: 40, bottom: 52 } : { top: 64, bottom: 76 }
    return [
      { kind: 'clef' as const, staff, measure: 0, left: 42, right: 49, ...lines },
      { kind: 'time' as const, staff, measure: 0, left: 51, right: 56, ...lines },
    ]
  }),
  onsets: [],
}

it('widens the signs of a small score for a finger without covering the first note', () => {
  const heads = headTargets(signTargets(smallPiano, [0]), 0, 44)
  expect(heads.map(({ printed }) => printed.kind)).toEqual(['signs', 'signs'])
  for (const { box } of heads) {
    expect(box.right).toBeLessThan(64)
    expect(box.right - box.left).toBe(44)
  }
})

it('leaves each staff of a small score its own signs', () => {
  const [treble, bass] = headTargets(signTargets(smallPiano, [0]), 0, 44)
  expect(treble?.box.bottom).toBeLessThanOrEqual(bass?.box.top ?? 0)
  expect(treble?.box.top).toBeLessThan(40)
  expect(bass?.box.bottom).toBeGreaterThan(76)
})
