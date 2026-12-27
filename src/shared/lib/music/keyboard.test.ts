import { describe, expect, it } from 'vitest'
import { printedNote } from './chord-symbol'
import { onThePiano, pitchNamer } from './keyboard'
import { midi } from './pitch'

describe('onThePiano', () => {
  it.each([
    ['middle C', 60],
    ['the lowest key, A0', 21],
    ['the highest key, C8', 108],
  ])('keeps %s where it is', (_, key) => {
    expect(onThePiano(key)).toBe(key)
  })

  it.each([
    ['G#0, one below the lowest key, up one octave to G#1', 20, 32],
    ['MIDI 0 up as many octaves as it takes, to C1', 0, 24],
  ])('moves %s', (_, key, kept) => {
    expect(onThePiano(key)).toBe(kept)
  })

  it.each([
    ['C#8, one above the highest key, down one octave to C#7', 109, 97],
    ['MIDI 127 down as many octaves as it takes, to G7', 127, 103],
  ])('moves %s', (_, key, kept) => {
    expect(onThePiano(key)).toBe(kept)
  })
})

it.each([
  [61, 'C♯4'],
  [60, 'C4'],
])('names key %i in print: %s', (key, name) => {
  expect(pitchNamer(0, printedNote)(midi(key))).toBe(name)
})
