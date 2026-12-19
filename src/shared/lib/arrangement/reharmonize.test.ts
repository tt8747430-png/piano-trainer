import { describe, expect, it } from 'vitest'
import { note } from '@/shared/lib/music'
import { reharmonize } from './reharmonize'
import type { Chart, ChartBar } from './types'

const bar = (chords: ChartBar['chords']): ChartBar => ({ beats: 4, chords })
const chart = (bars: ChartBar[]): Chart => ({
  key: { tonic: note('C'), minor: false },
  meter: '4/4',
  sections: [{ systems: [bars] }],
})

describe('chords picked from another harmony', () => {
  it('keep the words of the chords that start where they start', () => {
    const written = chart([
      bar([
        {
          root: note('C'),
          quality: 'maj',
          beats: 2,
          words: { text: 'Si', hyphen: true, held: 0 },
        },
        {
          root: note('G'),
          quality: 'maj',
          beats: 2,
          words: { text: 'lent', hyphen: false, held: 0 },
        },
      ]),
    ])
    const changed = chart([
      bar([
        { root: note('A'), quality: 'min', beats: 2 },
        { root: note('E'), quality: 'min', beats: 2 },
      ]),
    ])
    const chords = reharmonize(written, changed).sections[0]?.systems[0]?.[0]?.chords
    expect(chords?.map((chord) => chord.words)).toEqual([
      { text: 'Si', hyphen: true, held: 0 },
      { text: 'lent', hyphen: false, held: 0 },
    ])
  })
})
