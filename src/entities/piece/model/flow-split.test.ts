import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { songFlows } from './flows'
import { splitFlow } from './flow-edits'
import { musicOfBars } from './flow-split'
import type { PieceMusic } from './music'

const BAR = 4 * TICKS_PER_BEAT
const NUDGED = { label: { x: 1, y: 1 } }

const SONG: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C', '{chorus} C C'],
  staves: [{ notes: 'C5/4 | D5/4 | E5/4 | F5/4' }],
}

const partsOf = (music: PieceMusic) => songFlows(splitFlow(music, 2)).map(({ music: part }) => part)

it('takes the places of the layouts with the bars of a passage', () => {
  const moves = {
    title: NUDGED,
    'bar@1': NUDGED,
    'bar@2': NUDGED,
    'section@1': NUDGED,
    [`staff0@${BAR}`]: NUDGED,
    [`staff0@${3 * BAR}`]: NUDGED,
  }
  const cue = { staff: 'staff0', from: 'staff0' } as const
  const music: PieceMusic = {
    ...SONG,
    layouts: { score: { moves, cues: [{ ...cue, first: 1, last: 2 }] } },
  }
  expect(musicOfBars(music, { from: 2, to: 3 }).layouts?.score).toEqual({
    moves: {
      title: NUDGED,
      'bar@0': NUDGED,
      'section@0': NUDGED,
      [`staff0@${BAR}`]: NUDGED,
    },
    cues: [{ ...cue, first: 0, last: 0 }],
  })
  expect(musicOfBars(music, { from: 0, to: 0 }).layouts?.score).toEqual({
    moves: { title: NUDGED },
  })
})

describe('the time signature of the second part of a split', () => {
  it.each<[string, Partial<PieceMusic>, Partial<PieceMusic>]>([
    ['common time of the song', { timeSymbol: true }, { meter: '4/4', timeSymbol: true }],
    ['a hidden one of the song', { timeHidden: true }, { meter: '4/4', timeHidden: true }],
    [
      'cut time from an earlier bar',
      { lines: ['{verse} C {meter=2/2 symbol=cut} C', '{chorus} C C'] },
      { meter: '2/2', timeSymbol: true },
    ],
  ])('keeps the sign: %s', (_, song, expected) => {
    expect(partsOf({ ...SONG, ...song })[1]).toMatchObject(expected)
  })

  it('has numbers when the meter last changed to one in numbers', () => {
    const lines = ['{verse} C {meter=2/2} C', '{chorus} C C']
    expect(partsOf({ ...SONG, lines, timeSymbol: true })[1]?.timeSymbol).toBeUndefined()
  })
})

it.each([
  ['held over the cut', 'down@4 up@12', ['down@4 up@8', 'down@0 up@4']],
  ['held half down', 'down~0.5@4 up@12', ['down~0.5@4 up@8', 'down~0.5@0 up@4']],
  [
    'held by another pedal',
    'una-down@4 up@6 una-up@12',
    ['una-down@4 up@6 una-up@8', 'una-down@0 una-up@4'],
  ],
  ['changed at the cut', 'down@4 change@8 up@12', ['down@4 up@8', 'down@0 up@4']],
  ['lifted at the cut', 'down@4 up@8', ['down@4 up@8', undefined]],
  ['lifted at the end', 'down@12 up@16', [undefined, 'down@4 up@8']],
])('lifts a pedal %s and presses it again', (_, pedal, parts) => {
  expect(partsOf({ ...SONG, pedal }).map((part) => part.pedal)).toEqual(parts)
})
