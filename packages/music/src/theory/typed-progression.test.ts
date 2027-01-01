import { expect, it } from 'vitest'
import {
  C_MAJOR,
  chordPlayed,
  keyParam,
  midi,
  numeralsParam,
  progressionWithChord,
  unreadInProgression,
} from '.'

it.each([
  ['I xyz V', 'xyz'],
  ['C Am7 Hello G7', 'Hello'],
  ['I – V – vi – IV', undefined],
  ['I-V-vi-IV', undefined],
  ['c am7 | dm7 g7', undefined],
  ['I V C G', undefined],
  ['', undefined],
])('names what can’t be read in “%s”', (text, word) => {
  expect(unreadInProgression(text)).toBe(word)
})

it.each([
  [
    'the chords of the key',
    [
      [48, 52, 55],
      [45, 48, 52],
      [53, 57, 60],
    ],
    'I-vi-IV in C',
  ],
  [
    'a dominant of the chord after it',
    [
      [48, 52, 55],
      [53, 57, 60],
      [50, 54, 57, 60],
      [55, 59, 62],
    ],
    'I-IV-V7/V-V in C',
  ],
  [
    'the key the chords are in',
    [
      [50, 54, 57],
      [55, 59, 62],
      [57, 61, 64],
      [50, 54, 57],
    ],
    'I-IV-V-I in D',
  ],
])('writes chords played one after another as %s', (_, played, written) => {
  const line = played.reduce(
    (now, keys) => {
      const chord = chordPlayed(keys.map(midi), now.key)
      const read = chord && progressionWithChord(now.p, now.key, chord)
      return read ? { p: numeralsParam(read.numerals), key: read.key } : now
    },
    { p: '', key: C_MAJOR },
  )
  expect(`${line.p} in ${keyParam(line.key)}`).toBe(written)
})
