import { describe, expect, it } from 'vitest'
import { arrange } from './arrange'
import { chordNamed, keyNamed, noteAt, patternOf, soundOf } from './testing'
import type { Chart, ChartBar, PlacedNote, TunePattern } from './types'

const C = keyNamed('C')

const tunePattern = (use: 'double' | 'harmony'): TunePattern => ({
  id: use,
  rh: { kind: 'tune', use, withoutTune: patternOf().rh },
  lh: patternOf().lh,
  withoutTune: patternOf(),
})

const played = (
  use: 'double' | 'harmony',
  bars: readonly ChartBar[],
  tune: readonly PlacedNote[],
) => {
  const chart: Chart = { key: C, meter: '4/4', sections: [{ systems: [bars] }] }
  const { notes } = arrange(chart, {
    tonic: C.tonic,
    pattern: tunePattern(use),
    staves: [{ clef: 'treble', notes: tune }],
    hearTune: true,
  })
  return {
    right: notes.filter((n) => n.hand === 'rh').map(soundOf),
    staffHeard: notes.filter((n) => n.hand === 'staff' && !n.silent).map(soundOf),
  }
}

it('a right hand that plays the tune plays it where there is no chord too', () => {
  const bars = [
    { beats: 1, chords: [] },
    { beats: 4, chords: [chordNamed('C', 2)] },
    { beats: 4, beatsBeforeChords: 2, chords: [chordNamed('G', 2)] },
    { beats: 4, chords: [], hands: { rh: [] } },
  ]
  const tune = [
    noteAt('G4', 0, 1),
    noteAt('C5', 1, 2),
    noteAt('D5', 3, 2),
    noteAt('E5', 5, 2),
    noteAt('D5', 7, 2),
    noteAt('C5', 9, 4),
  ]
  expect(played('double', bars, tune)).toEqual({
    right: ['G4 0+1', 'C5 1+2', 'D5 3+2', 'E5 5+2', 'D5 7+2'],
    staffHeard: ['C5 9+4'],
  })
})

describe('the harmony under a tune ends with its chord', () => {
  it.each<[string, readonly ChartBar[], readonly PlacedNote[], readonly string[]]>([
    [
      'and is struck again from the next one under a held note',
      [{ beats: 4, chords: [chordNamed('C', 2), chordNamed('F', 2)] }],
      [noteAt('C5', 0, 4)],
      ['E4 0+2', 'G4 0+2', 'C5 0+4', 'F4 2+2', 'A4 2+2'],
    ],
    [
      'and ends with the note where that is shorter',
      [{ beats: 4, chords: [chordNamed('C', 2), chordNamed('F', 2)] }],
      [noteAt('C5', 1, 2)],
      ['E4 1+1', 'G4 1+1', 'C5 1+2', 'F4 2+1', 'A4 2+1'],
    ],
    [
      'and comes with the first chord under a held pickup',
      [
        { beats: 1, chords: [] },
        { beats: 4, chords: [chordNamed('C', 4)] },
      ],
      [noteAt('C5', 0, 3)],
      ['C5 0+3', 'E4 1+2', 'G4 1+2'],
    ],
    [
      'and stays out under a note the right hand does not play',
      [
        { beats: 4, chords: [chordNamed('C', 4)], hands: { rh: [] } },
        { beats: 4, chords: [chordNamed('F', 4)] },
      ],
      [noteAt('C5', 0, 8)],
      [],
    ],
  ])('%s', (_when, bars, tune, right) => {
    expect(played('harmony', bars, tune).right).toEqual(right)
  })
})
