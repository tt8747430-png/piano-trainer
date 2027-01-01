import { expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { TimedNote } from './types'

const BAR = 4 * TICKS_PER_BEAT
const held: TimedNote[] = [
  {
    midi: midi(74),
    spelled: { letter: 'D', accidental: 0 },
    startTick: BAR - TICKS_PER_BEAT,
    durationTicks: 2 * TICKS_PER_BEAT,
    hand: 'rh',
  },
]
const written = (notes: TimedNote[]) =>
  notate({
    key: C_MAJOR,
    meter: '4/4',
    bars: [0, 1, 2].map((bar) => ({ startTick: bar * BAR, beats: 4 })),
    notes,
    chords: [],
  })
const score = written(held)
const ties = (from: number, to: number, of = score) =>
  (scoreToMei({ ...of, measures: of.measures.slice(from, to) }).match(/<tie [^>]*>/g) ?? []).map(
    (tie) => tie.replace(/xml:id="[^"]*" staff="1" /, ''),
  )

it('ties a note to the next line, out of the last bar and into the first', () => {
  const start = `n-treble-${BAR - TICKS_PER_BEAT}-1-0`
  const end = `n-treble-${BAR}-1-0`
  expect(ties(0, 2)).toEqual([`<tie startid="#${start}" endid="#${end}"/>`])
  expect(ties(0, 1)).toEqual([`<tie startid="#${start}" tstamp2="0m+5"/>`])
  expect(ties(1, 3)).toEqual([`<tie tstamp="0" endid="#${end}"/>`])
})

it('ties each of two voices that hold one note over the barline', () => {
  const [first] = held
  const both = first ? [first, { ...first, voice: 2 as const }] : []
  const ends = ties(0, 3, written(both)).map((tie) => tie.match(/\d+-\d(?=-0")/g))
  expect(ends).toEqual([
    [`${BAR - TICKS_PER_BEAT}-1`, `${BAR}-1`],
    [`${BAR - TICKS_PER_BEAT}-2`, `${BAR}-2`],
  ])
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

it('keeps the side, the dashes and the raised ends of a tie on both of its halves', () => {
  const [note] = held
  if (!note) throw new Error('No note is held')
  const look = {
    tieSide: 'above',
    tieDashed: true,
    offset: {
      [`tie74-${TICKS_PER_BEAT}-h`]: { x: 0, y: 4 },
      [`tie74-${TICKS_PER_BEAT}-t`]: { x: 0, y: 2 },
    },
  } as const
  const looked = written([{ ...note, marks: look }])
  const drawn = (from: number, to: number) =>
    / curvedir=.*(?=\/>)/.exec(ties(from, to, looked)[0] ?? '')?.[0]
  expect(drawn(0, 2)).toBe(' curvedir="above" lform="dashed" type="lift-4_2"')
  expect(drawn(0, 1)).toBe(' curvedir="above" lform="dashed" type="lift-4_3"')
  expect(drawn(1, 3)).toBe(' curvedir="above" lform="dashed" type="lift-3_2"')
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
