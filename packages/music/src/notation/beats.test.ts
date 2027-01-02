import { describe, expect, it } from 'vitest'
import {
  beatsPerBar,
  C_MAJOR,
  eighthTicks,
  midi,
  note,
  TICKS_PER_BEAT,
  type Meter,
} from '@piano/music'
import { beatGrid } from './beats'
import { notate } from './notate'
import type { Score, TimedMusic } from './types'

type Grouping = readonly number[] | undefined

const scored = (
  meter: Meter,
  bars: readonly { readonly beats: number; readonly grouping?: Grouping }[],
  lengths: readonly number[] = [],
): Score => {
  let start = 0
  const placed = bars.map(({ beats, grouping }) => {
    const bar = { startTick: start, beats, ...(grouping ? { grouping } : {}) }
    start += beats * TICKS_PER_BEAT
    return bar
  })
  let at = 0
  const notes = lengths.flatMap((length): TimedMusic['notes'] => {
    const startTick = Math.round(at * TICKS_PER_BEAT)
    at += Math.abs(length)
    return length < 0
      ? []
      : [
          {
            midi: midi(72),
            spelled: note('C'),
            hand: 'rh',
            startTick,
            durationTicks: Math.round(at * TICKS_PER_BEAT) - startTick,
          },
        ]
  })
  return notate({ key: C_MAJOR, meter, bars: placed, notes, chords: [] })
}

const quavers = (meter: Meter, lengths: readonly number[], grouping: Grouping) => {
  const quaver = eighthTicks(meter) / TICKS_PER_BEAT
  const score = scored(
    meter,
    [{ beats: beatsPerBar(meter), grouping }],
    lengths.map((each) => each * quaver),
  )
  return (score.measures[0]?.staves.treble[0]?.events ?? [])
    .map((event) => {
      const tied = event.kind === 'notes' && event.notes.some((each) => each.tie)
      const { value, dots } = event.duration
      return `${event.kind === 'rest' ? 'r' : ''}${value}${'.'.repeat(dots)}${tied ? '~' : ''}`
    })
    .join(' ')
}

describe('notes and rests show the beats of the bar', () => {
  it.each<[Meter, Grouping, readonly number[], string]>([
    ['5/8', undefined, [3, 2], '4. 4'],
    ['5/8', [2, 3], [2, 3], '4 4.'],
    ['5/8', undefined, [4, 1], '4.~ 8 8'],
    ['5/8', undefined, [5], '4.~ 4'],
    ['7/8', [3, 2, 2], [3, 2, 2], '4. 4 4'],
    ['7/8', [3, 2, 2], [3, 4], '4. 2'],
    ['7/8', undefined, [3, 1, 3], '4. 8 4.'],
    ['7/8', undefined, [7], '2~ 4.'],
    ['8/8', undefined, [3, 3, 2], '4. 4. 4'],
    ['8/8', [3, 2, 3], [3, 2, 3], '4. 4 4.'],
    ['8/8', undefined, [8], '1'],
    ['9/8', [2, 2, 2, 3], [2, 2, 2, 3], '4 4 4 4.'],
    ['6/8', undefined, [1, 2, 3], '8 4 4.'],
    ['4/4', undefined, [3, 3, 2], '4. 8~ 4 4'],
    ['6/4', undefined, [6, 6], '2. 2.'],
    ['6/4', undefined, [4, 4, 4], '2 4~ 4 2'],
    ['6/4', undefined, [8, 4], '2.~ 4 2'],
    ['6/4', undefined, [3, 1, 2, 6], '4. 8 4 2.'],
    ['6/4', undefined, [12], '1.'],
    ['4/4', undefined, [1, 2, 5], '8 4 8~ 2'],
    ['4/4', undefined, [1, 3, 4], '8 8~ 4 2'],
    ['4/4', undefined, [1, 4, 3], '8 8~ 4~ 8 8~ 4'],
    ['3/4', undefined, [1, 5], '8 8~ 2'],
    ['2/4', undefined, [1, 3], '8 8~ 4'],
    ['5/4', undefined, [10], '2.~ 2'],
    ['5/4', [3, 2], [10], '2.~ 2'],
    ['5/4', [2, 3], [10], '2~ 2.'],
    ['2+3/4', undefined, [10], '2~ 2.'],
    ['5/4', undefined, [6, 4], '2. 2'],
    ['5/4', undefined, [4, 6], '2 4~ 2'],
    ['5/4', [2, 3], [4, 6], '2 2.'],
    ['5/4', [2, 3], [6, 4], '2~ 4 2'],
    ['5/4', undefined, [8, 2], '2.~ 4 4'],
    ['5/4', undefined, [5, 2, 3], '2~ 8 8~ 8 8~ 4'],
    ['5/4', undefined, [7, 2, 1], '2.~ 8 4 8'],
    ['5/4', [2, 3], [5, 2, 3], '2~ 8 4 8~ 4'],
    ['6/4', undefined, [5, 2, 5], '2~ 8 8~ 8 8~ 2'],
    ['6/4', [2, 2, 2], [4, 4, 4], '2 2 2'],
    ['7/4', undefined, [14], '1~ 2.'],
    ['7/4', [3, 4], [14], '2.~ 1'],
    ['7/4', [2, 2, 3], [14], '1~ 2.'],
    ['3+2+2/4', undefined, [6, 8], '2. 1'],
    ['4/4', [3, 1], [8], '1'],
  ])('%s grouped %o, quavers %o, is %s', (meter, grouping, lengths, written) => {
    expect(quavers(meter, lengths, grouping)).toBe(written)
  })

  it.each<[Meter, Grouping, readonly number[], string]>([
    ['7/8', undefined, [1], '8 r8 r4 r4.'],
    ['7/8', [3, 2, 2], [1], '8 r8 r8 r4 r4'],
    ['7/8', [2, 3, 2], [1], '8 r8 r4. r4'],
    ['5/8', undefined, [1], '8 r8 r8 r4'],
    ['5/8', [2, 3], [1], '8 r8 r4.'],
    ['6/4', undefined, [2], '4 r4 r4 r2.'],
    ['6/4', undefined, [-4, 2, 6], 'r2 4 2.'],
    ['6/4', undefined, [1], '8 r8 r4 r4 r2.'],
    ['6/8', undefined, [1], '8 r8 r8 r4.'],
    ['4/4', undefined, [1], '8 r8 r4 r2'],
  ])('%s grouped %o, quavers %o and a silence, is %s', (meter, grouping, lengths, written) => {
    expect(quavers(meter, lengths, grouping)).toBe(written)
  })
})

describe('where the beats of each bar fall', () => {
  const starts = (meter: Meter, bars: Parameters<typeof scored>[1]) => {
    const { measures } = scored(meter, bars)
    return measures.map((bar, at) =>
      beatGrid(measures, meter)
        .filter(({ measure }) => measure === at)
        .map(({ tick }) => Math.round(((tick - bar.startTick) / TICKS_PER_BEAT) * 100) / 100),
    )
  }

  it.each<[string, Meter, Parameters<typeof scored>[1], number[][]]>([
    ['a plain bar', '4/4', [{ beats: 4 }], [[0, 1, 2, 3]]],
    ['the bar’s own grouping', '5/8', [{ beats: 2.5, grouping: [2, 3] }], [[0, 1]]],
    ['the usual grouping', '5/8', [{ beats: 2.5 }], [[0, 1.5]]],
    ['an additive meter', '2+3/8', [{ beats: 2.5 }], [[0, 1]]],
    [
      'a pickup, counted back from its bar line',
      '4/4',
      [{ beats: 1.5 }, { beats: 4 }],
      [
        [0, 0.5],
        [0, 1, 2, 3],
      ],
    ],
    ['a pickup in compound time', '6/8', [{ beats: 0.5 }, { beats: 2 }], [[0], [0, 1]]],
    [
      'a bar longer than the meter',
      '4/4',
      [{ beats: 4 }, { beats: 5 }],
      [
        [0, 1, 2, 3],
        [0, 1, 2, 3, 4],
      ],
    ],
    [
      'a short bar in compound time',
      '6/8',
      [{ beats: 2 }, { beats: 4 / 3 }, { beats: 2 }],
      [
        [0, 1],
        [0, 1],
        [0, 1],
      ],
    ],
  ])('in %s', (_, meter, bars, expected) => {
    expect(starts(meter, bars)).toEqual(expected)
  })
})
