import { expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { addInterval } from './notes'

const added = (steps: readonly number[]) => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    hands: { rh: 'C5/4', lh: 'C3/4' },
  })
  return addInterval(draft, 'rh', 0, steps)
    .hands.rh.map((n) => n.midi)
    .sort((a, b) => a - b)
}

it.each([
  [[2], [72, 76]],
  [
    [2, 4],
    [72, 76, 79],
  ],
  [
    [2, -5],
    [64, 72, 76],
  ],
])('adds the intervals %o from the note itself', (steps, keys) => {
  expect(added(steps)).toEqual(keys)
})
