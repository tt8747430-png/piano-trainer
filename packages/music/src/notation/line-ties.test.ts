import { expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'

const BAR = 4 * TICKS_PER_BEAT
const score = notate({
  key: C_MAJOR,
  meter: '4/4',
  bars: [0, 1, 2].map((bar) => ({ startTick: bar * BAR, beats: 4 })),
  notes: [
    {
      midi: midi(74),
      spelled: { letter: 'D', accidental: 0 },
      startTick: BAR - TICKS_PER_BEAT,
      durationTicks: 2 * TICKS_PER_BEAT,
      hand: 'rh',
    },
  ],
  chords: [],
})
const ties = (from: number, to: number) =>
  (
    scoreToMei({ ...score, measures: score.measures.slice(from, to) }).match(/<tie [^>]*>/g) ?? []
  ).map((tie) => tie.replace(/xml:id="[^"]*" staff="1" /, ''))

it('ties a note to the next line, out of the last bar and into the first', () => {
  const start = `n-treble-${BAR - TICKS_PER_BEAT}-1-0`
  const end = `n-treble-${BAR}-1-0`
  expect(ties(0, 2)).toEqual([`<tie startid="#${start}" endid="#${end}"/>`])
  expect(ties(0, 1)).toEqual([`<tie startid="#${start}" tstamp2="0m+5"/>`])
  expect(ties(1, 3)).toEqual([`<tie tstamp="0" endid="#${end}"/>`])
})

it('gives both halves of a tie over a line end one name, so they are chosen together', () => {
  const nameOf = (from: number, to: number) =>
    /<tie xml:id="([^"]*)"/.exec(
      scoreToMei({ ...score, measures: score.measures.slice(from, to) }),
    )?.[1]
  expect([nameOf(0, 1), nameOf(1, 3)]).toEqual([
    `k-treble-${BAR}-1-tie74`,
    `k-treble-${BAR}-1-tie74`,
  ])
})

it('knows a note held from the line before, when a line is written by itself', () => {
  const line = notate({
    key: C_MAJOR,
    meter: '4/4',
    bars: [{ startTick: 0, beats: 4 }],
    notes: [
      {
        midi: midi(74),
        spelled: { letter: 'D', accidental: 0 },
        startTick: -TICKS_PER_BEAT,
        durationTicks: 2 * TICKS_PER_BEAT,
        hand: 'rh',
        marks: { articulations: ['accent'] },
      },
    ],
    chords: [],
    continued: true,
  })
  const [held] = line.measures[0]?.staves.treble?.[0]?.events ?? []
  expect(held).toMatchObject({ kind: 'notes', notes: [{ midi: 74, continues: true }] })
  expect(held?.marks).toBeUndefined()
})
