import { expect, it } from 'vitest'
import { keyParam, midi } from '@piano/music'
import { playedKey } from './played-key'

it.each([
  ['a major triad', [60, 64, 67], 'C'],
  ['a minor triad in an inversion', [60, 64, 69], 'Am'],
  ['a triad on a black key', [63, 67, 70], 'Eb'],
  ['a 7th chord', [67, 71, 74, 77], undefined],
  ['two keys', [60, 67], undefined],
])('%s chooses its own key or none', (_, keys, chosen) => {
  const key = playedKey(keys.map((each) => midi(each)))
  expect(key && keyParam(key)).toBe(chosen)
})
