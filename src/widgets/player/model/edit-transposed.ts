import { eachChord, sectionChords, transposeSheet, type ChordSheet } from '@piano/music/arrangement'
import { transposeChord, type Chord } from '@piano/music'

export const asWritten = (chord: Chord, shown: ChordSheet, own: ChordSheet): Chord =>
  transposeChord(chord, shown.key.tonic, own.key.tonic)

const chordsOf = (sheet: ChordSheet): readonly Chord[] =>
  sheet.sections.flatMap((section) => sectionChords(section).map(({ chord }) => chord))

export function editTransposed(
  own: ChordSheet,
  transpose: number,
  change: (sheet: ChordSheet) => ChordSheet,
): ChordSheet {
  const shown = transposeSheet(own, transpose)
  const before = chordsOf(own)
  const unchanged = new Map(chordsOf(shown).map((chord, at) => [chord, before[at]]))
  const moved = change(shown)
  return {
    ...moved,
    key: own.key,
    sections: moved.sections.map((section) =>
      eachChord(section, (each) => ({
        ...each,
        chord: unchanged.get(each.chord) ?? asWritten(each.chord, shown, own),
      })),
    ),
  }
}
