import { expect, it } from 'vitest'
import { beatsPerBar, C_MAJOR, midi, note, TICKS_PER_BEAT, type Meter } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'

const printed = (meter: Meter, lengths: readonly [number, number]) => {
  const mei = scoreToMei(
    notate({
      key: C_MAJOR,
      meter,
      bars: [{ startTick: 0, beats: beatsPerBar(meter) }],
      notes: lengths.map((beats, i) => ({
        midi: midi(72 + 4 * i),
        spelled: note(i === 0 ? 'C' : 'E'),
        hand: 'rh',
        startTick: i * lengths[0] * TICKS_PER_BEAT,
        durationTicks: beats * TICKS_PER_BEAT,
        ...(i === 0 ? { marks: { twoNoteTremolo: 2 } } : {}),
      })),
      chords: [],
    }),
  )
  const pair = /<fTrem[^>]*>(.*?)<\/fTrem>/.exec(mei)?.[1] ?? ''
  return [...pair.matchAll(/<note [^>]*?dur="(\d+)"(?: dots="(\d)")?/g)]
    .map(([, value, dots]) => `${value}${'.'.repeat(Number(dots ?? 0))}`)
    .join(' ')
}

it.each<[string, Meter, readonly [number, number], string]>([
  ['two crotchets', '2/4', [1, 1], '2 2'],
  ['two dotted crotchets', '6/8', [1, 1], '2. 2.'],
  ['two dotted minims', '6/4', [3, 3], '1. 1.'],
  ['a dotted note and a plain one', '5/4', [3, 2], ''],
])('a tremolo between %s in %s writes each at twice its value', (_, meter, lengths, expected) => {
  expect(printed(meter, lengths)).toBe(expected)
})
