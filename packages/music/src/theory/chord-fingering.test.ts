import { describe, expect, it } from 'vitest'
import { chordFingering } from './chord-fingering'
import { midi } from './pitch'

const fingered = (keys: readonly number[]) =>
  [...chordFingering(keys.map(midi))].map(([key, { hand, number }]) => `${key} ${hand}${number}`)

describe('the fingers on a chord', () => {
  it.each([
    ['a triad from middle C', [60, 64, 67], ['60 rh1', '64 rh3', '67 rh5']],
    ['a triad below middle C', [48, 52, 55], ['48 lh5', '52 lh3', '55 lh1']],
    ['a bass note under a triad', [36, 60, 64, 67], ['36 lh5', '60 rh1', '64 rh3', '67 rh5']],
    ['more keys than two hands hold', [36, 38, 40, 41, 43, 45, 60, 62, 64, 65, 67, 69], []],
  ])('are given to the hands: %s', (_, keys, fingers) => {
    expect(fingered(keys)).toEqual(fingers)
  })
})
