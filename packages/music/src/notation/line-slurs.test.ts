import { expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT, type Letter } from '@piano/music'

import { scoreToMei } from './mei'
import { notate } from './notate'
import { systemScore } from './system-score'
import type { TimedNote } from './types'

const BAR = 4 * TICKS_PER_BEAT

const wholeNote = (bar: number, pitch: number, letter: Letter): TimedNote => ({
  midi: midi(pitch),
  spelled: { letter, accidental: 0 },
  startTick: bar * BAR,
  durationTicks: BAR,
  hand: 'rh',
})
const LOW = [69, 'A'] as const
const HIGH = [81, 'A'] as const

const sides = (
  phrase: readonly (readonly [number, Letter])[],
  side?: 'above' | 'below',
): (string | undefined)[] => {
  const score = notate({
    key: C_MAJOR,
    meter: '4/4',
    bars: phrase.map((_, bar) => ({ startTick: bar * BAR, beats: 4 })),
    notes: phrase.map(([pitch, letter], bar) => wholeNote(bar, pitch, letter)),
    chords: [],
    spans: [
      { kind: 'slur', hand: 'rh', from: 0, to: (phrase.length - 1) * BAR, ...(side && { side }) },
    ],
  })
  return [
    [0, 2],
    [2, 4],
  ].map(
    ([from = 0, to = 0]) =>
      /<slur [^>]*curvedir="(\w+)"/.exec(scoreToMei(systemScore(score, from, to)))?.[1],
  )
}

it.each([
  ['stems both ways', [LOW, LOW, HIGH, HIGH], undefined, 'above'],
  ['every stem up', [LOW, LOW, LOW, LOW], undefined, 'below'],
  ['every stem down', [HIGH, HIGH, HIGH, HIGH], undefined, 'above'],
  ['a side of its own', [LOW, LOW, HIGH, HIGH], 'below', 'below'],
] as const)('keeps a slur over a line end on one side: %s', (_, phrase, own, side) => {
  expect(sides(phrase, own)).toEqual([side, side])
})
