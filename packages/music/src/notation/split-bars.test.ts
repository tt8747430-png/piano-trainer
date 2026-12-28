import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { notate } from './notate'
import type { TimedMusic, TimedNote } from './types'

const BEAT = TICKS_PER_BEAT

const note = (startTick: number, durationTicks: number): TimedNote => ({
  midi: midi(72),
  spelled: { letter: 'C', accidental: 0 },
  hand: 'rh',
  startTick,
  durationTicks,
})

const SPLIT: TimedMusic = {
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '3/4',
  bars: [
    { startTick: 0, beats: 3 },
    { startTick: 3 * BEAT, beats: 1.5, barline: 'repeat' },
    { startTick: 4.5 * BEAT, beats: 1.5, repeatStart: true },
  ],
  notes: [
    note(0, 3 * BEAT),
    note(3 * BEAT, BEAT),
    note(4.5 * BEAT, BEAT / 2),
    note(5 * BEAT, BEAT),
  ],
  chords: [],
}

it('writes each half of a bar split at a repeat in the meter, with its own notes only', () => {
  const { measures } = notate(SPLIT)
  expect(measures.map(({ time }) => [time.count, time.unit])).toEqual([
    [3, 4],
    [3, 4],
    [3, 4],
  ])
  const notesIn = measures.map(({ staves }) =>
    staves.treble.flatMap(({ events }) => events.filter((event) => event.kind === 'notes')),
  )
  expect(notesIn.map((events) => events.length)).toEqual([1, 1, 2])
})

it('counts from the bar line back when a line of music opens on the second half', () => {
  const opening = (bar: Partial<TimedMusic['bars'][number]>) =>
    notate({
      ...SPLIT,
      continued: true,
      bars: [
        { startTick: 0, beats: 1.5, split: true, ...bar },
        { startTick: 1.5 * BEAT, beats: 3 },
      ],
      notes: [],
    }).measures[0]?.from
  expect(opening({ repeatStart: true })).toBe(1.5 * BEAT)
  expect(opening({ barline: 'repeat' })).toBeUndefined()
})
