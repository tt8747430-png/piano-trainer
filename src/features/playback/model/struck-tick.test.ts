import { midi } from '@piano/music'
import { expect, it } from 'vitest'
import { struckTick } from './struck-tick'

const columns = [
  { tick: 0, keys: [48, 60] },
  { tick: 10, keys: [50, 62] },
  { tick: 20, keys: [52, 64] },
]

it.each([
  ['the notes written', [50, 62], 10],
  ['the same notes an octave higher', [62, 74], 10],
  ['one hand of two', [50], null],
  ['a note that is not written', [51, 63], null],
  ['nothing', [], null],
])('finds the place on the staff of %s', (_, keys, tick) => {
  expect(struckTick(columns, new Set(keys.map(midi)))).toBe(tick)
})
