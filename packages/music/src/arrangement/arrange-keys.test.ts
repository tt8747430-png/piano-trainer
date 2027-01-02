import { expect, it } from 'vitest'
import { chordSymbol, keySymbol } from '@piano/music'
import { arrange } from './arrange'
import { chordNamed, keyNamed, noteAt, patternOf, pitchName } from './testing'
import type { Chart, StaffMusic } from './types'

const TUNE: StaffMusic = {
  clef: 'treble',
  notes: [
    noteAt('G4', 0, 4),
    noteAt('C5', 4, 2, { grace: [{ ...noteAt('B♭4', 0, 0), appoggiatura: true }] }),
    noteAt('E♭5', 6, 2),
    noteAt('B4', 8, 4),
  ],
}

const song = (change: string, chord: string): Chart => ({
  key: keyNamed('G'),
  meter: '4/4',
  sections: [
    {
      systems: [
        [
          { beats: 4, chords: [chordNamed('G', 4)], hands: { rh: [noteAt('B4', 0, 4)] } },
          {
            beats: 4,
            keyChange: keyNamed(change),
            chords: [chordNamed(chord, 4)],
            hands: {
              rh: [noteAt('C5', 0, 4, { grace: [{ ...noteAt('B♭4', 0, 0), appoggiatura: true }] })],
            },
            ossia: { rh: [noteAt('E♭5', 0, 4)] },
          },
          { beats: 4, keyChange: keyNamed('G'), chords: [chordNamed('D/F#', 4)] },
        ],
      ],
    },
  ],
})

it.each([
  ['G', 'G A♭ G', 'G A♭ D/F#', 'B4 C5 (B♭4)', 'E♭5', 'G4 C5 (B♭4) E♭5 B4'],
  ['D♭', 'D♭ D D♭', 'D♭ D A♭/C', 'F5 F#5 (E5)', 'A5', 'D♭5 F#5 (E5) A5 F5'],
  ['G♭', 'G♭ G G♭', 'G♭ G D♭/F', 'B♭4 B4 (A4)', 'D5', 'G♭4 B4 (A4) D5 B♭4'],
  ['A', 'A B♭ A', 'A B♭ E/G#', 'C#5 D5 (C5)', 'F5', 'A4 D5 (C5) F5 C#5'],
])(
  'a song that changes from G to A flat, played from %s, is spelled in the key of each bar',
  (tonic, keys, chords, hand, ossia, staff) => {
    const played = arrange(song('A♭', 'A♭'), {
      tonic: keyNamed(tonic).tonic,
      pattern: patternOf(),
      staves: [TUNE],
      hearTune: true,
    })
    const written = (from: string, notes = played.notes) =>
      notes
        .filter((n) => n.hand === from)
        .map((n) => [pitchName(n), ...(n.marks?.grace ?? []).map((g) => `(${pitchName(g)})`)])
        .flat()
        .join(' ')
    expect(played.bars.map((bar) => keySymbol(bar.key ?? played.key)).join(' ')).toBe(keys)
    expect(played.chords.map(chordSymbol).join(' ')).toBe(chords)
    expect(written('rh')).toBe(hand)
    expect(written('rh', played.ossia)).toBe(ossia)
    expect(written('staff')).toBe(staff)
  },
)
