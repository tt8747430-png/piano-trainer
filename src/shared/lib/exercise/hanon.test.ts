import { expect, it } from 'vitest'
import { MIDDLE_C, note } from '@/shared/lib/music'
import { hanon, type HanonFigure } from './hanon'

const TWO_OCTAVES: HanonFigure = {
  runs: [{ from: 0, times: 14, steps: [0, 2, 3, 4, 5, 4, 3, 2], rh: '12345432', lh: '54321234' }],
}

it.each([
  ['C', 0, 0],
  ['E', -1, 3],
  ['F', 1, 6],
  ['G', 0, -5],
  ['B', 0, -1],
] as const)('starts on the %s%i nearest middle C', (letter, accidental, away) => {
  const { notes } = hanon({ root: note(letter, accidental), figure: TWO_OCTAVES })
  expect(notes.find((each) => each.hand === 'rh')?.midi).toBe(MIDDLE_C + away)
})
