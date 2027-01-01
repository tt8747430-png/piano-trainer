import { expect, it } from 'vitest'
import {
  C_MAJOR,
  chordPlayed,
  chordsOfLine,
  keyParam,
  midi,
  numeralsParam,
  progressionWithChord,
  unreadInProgression,
  type Key,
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
      const read = chord && progressionWithChord(now.p, now.key, chord, { from: C_MAJOR })
      return read ? { p: numeralsParam(read.numerals), key: read.key } : now
    },
    { p: '', key: C_MAJOR },
  )
  expect(`${line.p} in ${keyParam(line.key)}`).toBe(written)
})

it.each([
  ['G D Em C', 'G', 'I-V-vi-IV in G'],
  ['D A Bm G', 'D', 'I-V-vi-IV in D'],
  ['Bb F Gm Eb', 'Bb', 'I-V-vi-IV in Bb'],
  ['F C Dm Bb', 'C', 'I-V-vi-IV in F'],
  ['C G Am F', 'C', 'I-V-vi-IV in C'],
  ['G C D G', 'G', 'I-IV-V-I in G'],
  ['Am Dm E Am', 'Am', 'i-iv-V-i in Am'],
  ['Em C G D', 'C', 'i-VI-III-VII in Em'],
  ['Dm7 G7 Cmaj7', 'C', 'ii7-V7-Imaj7 in C'],
])('reads %s, played chord by chord, in its key', (line, afterThree, written) => {
  const steps = (chordsOfLine(line) ?? []).reduce<{ p: string; key: Key }[]>((done, chord) => {
    const now = done.at(-1) ?? { p: '', key: C_MAJOR }
    const read = progressionWithChord(now.p, now.key, chord, { from: C_MAJOR })
    return [...done, read ? { p: numeralsParam(read.numerals), key: read.key } : now]
  }, [])
  const last = steps.at(-1)
  expect(steps[2] && keyParam(steps[2].key)).toBe(afterThree)
  expect(last && `${last.p} in ${keyParam(last.key)}`).toBe(written)
})
