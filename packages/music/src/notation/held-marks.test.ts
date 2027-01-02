import { describe, expect, it } from 'vitest'
import {
  C_MAJOR,
  midi,
  TICKS_PER_BEAT,
  type NoteMarks,
  type OtherVoice,
  type PlacedRest,
} from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { TimedNote } from './types'

const BAR = 4 * TICKS_PER_BEAT

const dynamicsOf = (from: number, beats: number, at: number, marks: NoteMarks) => {
  const mei = scoreToMei(
    notate({
      key: C_MAJOR,
      meter: '4/4',
      bars: [0, 1].map((bar) => ({ startTick: bar * BAR, beats: 4 })),
      notes: [
        {
          midi: midi(74),
          spelled: { letter: 'D', accidental: 0 },
          startTick: from * TICKS_PER_BEAT,
          durationTicks: beats * TICKS_PER_BEAT,
          hand: 'rh',
        },
      ],
      rests: [{ hand: 'rh', startTick: at * TICKS_PER_BEAT, durationTicks: TICKS_PER_BEAT, marks }],
      chords: [],
    }),
  )
  return mei
    .split('</measure>')
    .map((bar) =>
      [
        ...bar.matchAll(
          /<(dynam|fermata) xml:id="[^"]*-(\d+)-1-\w+"[^>]* (tstamp|startid)="([^"]+)"/g,
        ),
      ].map(
        ([, element, tick, by, place]) =>
          `${element} ${Number(tick) / TICKS_PER_BEAT} ${by} ${place}`,
      ),
    )
    .slice(0, 2)
}

it('draws a dynamic at its beat inside a held note', () => {
  expect(dynamicsOf(0, 4, 2, { dynamic: 'p' })).toEqual([['dynam 2 tstamp 3'], []])
})

it('draws it in the next bar where the note is tied over', () => {
  expect(dynamicsOf(2, 6, 5, { dynamic: 'p' })).toEqual([[], ['dynam 5 tstamp 2']])
  expect(dynamicsOf(2, 6, 4, { dynamic: 'p' })).toEqual([[], ['dynam 4 tstamp 1']])
})

it('draws no fermata there, which a note or a rest carries', () => {
  expect(dynamicsOf(0, 4, 2, { articulations: ['fermata'], dynamic: 'p' })).toEqual([
    ['dynam 2 tstamp 3'],
    [],
  ])
})

describe('signs on the rests of a voice that has no notes in the bar', () => {
  const held = (voice: OtherVoice | undefined, at: number, marks: NoteMarks): PlacedRest => ({
    hand: 'rh',
    ...(voice ? { voice } : {}),
    startTick: at * TICKS_PER_BEAT,
    durationTicks: TICKS_PER_BEAT,
    marks,
  })
  const signsOver = (notes: readonly TimedNote[], rests: readonly PlacedRest[]) =>
    [
      ...scoreToMei(
        notate({
          key: C_MAJOR,
          meter: '4/4',
          bars: [{ startTick: 0, beats: 4 }],
          notes,
          rests,
          chords: [],
        }),
      ).matchAll(/<(dynam|harm|fermata) xml:id="k-treble-(\d+)-(\d)-/g),
    ].map(([, sign, tick, voice]) => `${sign} ${Number(tick) / TICKS_PER_BEAT} voice ${voice}`)
  const D: TimedNote = {
    midi: midi(74),
    spelled: { letter: 'D', accidental: 0 },
    startTick: 0,
    durationTicks: 4 * TICKS_PER_BEAT,
    hand: 'rh',
  }
  const half = { ...D, durationTicks: 2 * TICKS_PER_BEAT }

  it.each<[string, readonly TimedNote[], readonly PlacedRest[], readonly string[]]>([
    [
      'inside a held note, each in its own voice',
      [D],
      [held(2, 2, { figures: '6 4' }), held(3, 2, { figures: '6 4' })],
      ['harm 2 voice 2', 'harm 2 voice 3'],
    ],
    ['where a note starts', [D], [held(2, 0, { dynamic: 'p' })], ['dynam 0 voice 2']],
    [
      'beside the voices that do sound',
      [D, { ...half, midi: midi(60), voice: 2 }],
      [held(3, 1, { dynamic: 'p' })],
      ['dynam 1 voice 3'],
    ],
    [
      'on a rest that has signs of its own',
      [half],
      [
        held(undefined, 2, { dynamic: 'p' }),
        held(2, 2, { figures: '6', articulations: ['fermata'] }),
      ],
      ['dynam 2 voice 1', 'fermata 2 voice 2', 'harm 2 voice 2'],
    ],
    ['in a silent bar', [], [held(2, 1, { dynamic: 'p' })], ['dynam 1 voice 2']],
  ])('are drawn %s', (_where, notes, rests, expected) => {
    expect(signsOver(notes, rests)).toEqual(expected)
  })
})
