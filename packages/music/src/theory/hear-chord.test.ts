import { expect, it } from 'vitest'
import { CHORD_FRAMES, hearChord } from './hear-chord'

const RATE = 48000

const piano = (keys: readonly number[], a4 = 440) =>
  Float32Array.from({ length: CHORD_FRAMES }, (_, at) =>
    keys.reduce((sum, key) => {
      const pitch = a4 * 2 ** ((key - 69) / 12)
      return [1, 2, 3, 4, 5, 6].reduce(
        (all, n) =>
          all + 0.1 * 0.45 ** (n - 1) * Math.sin((2 * Math.PI * pitch * n * at) / RATE + key * n),
        sum,
      )
    }, 0),
  )

it.each([
  ['C', [60, 64, 67]],
  ['Am in first inversion', [60, 64, 69]],
  ['G7', [55, 59, 62, 65]],
  ['Bdim7', [59, 62, 65, 68]],
  ['C over its bass', [48, 64, 67, 72]],
])('hears %s', (_, keys) => {
  expect(hearChord(piano(keys), RATE)).toEqual(keys)
})

it('hears the chord on a piano tuned low, when the tuner says so', () => {
  expect(hearChord(piano([60, 64, 67], 415), RATE, 415)).toEqual([60, 64, 67])
})

it('hears nothing in silence', () => {
  expect(hearChord(new Float32Array(CHORD_FRAMES), RATE)).toEqual([])
})
