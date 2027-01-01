import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { scalePlace } from './scale-place'

const C_MAJOR = [60, 62, 64, 65, 67, 69, 71, 72].map(midi)

it.each([
  ['up and back down', [60, 62, 64, 62, 60], [0, 1, 2, 1, 0]],
  ['to the octave above, and on', [69, 71, 72, 74, 76], [5, 6, 7, 1, 2]],
  ['down past the tonic', [62, 60, 59, 57], [1, 0, 6, 5]],
  ['with both hands', [48, 60, 50, 62], [0, 0, 1, 1]],
  ['from any note', [67, 69], [4, 5]],
  ['past a wrong note', [60, 62, 63, 64], [0, 1, 1, 2]],
  ['with a wrong note first', [61], [null]],
])('follows the scale %s', (_, played, places) => {
  let at: number | null = null
  const followed = played.map((key) => (at = scalePlace(C_MAJOR, at, midi(key))))
  expect(followed).toEqual(places)
})
