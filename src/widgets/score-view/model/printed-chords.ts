import { readChordSymbol, spellChord } from '@piano/music'
import type { PerformedChord, Performance } from '@piano/music/arrangement'
import { notate, writtenChords, type NotationLayout, type StaffId } from '@piano/music/notation'

const NO_CHORDS: readonly PerformedChord[] = []

export function printedChords(
  performance: Performance,
  laidOut: NotationLayout | undefined = {},
  hidden: readonly StaffId[] = [],
): readonly PerformedChord[] {
  if (laidOut.chords === false) return NO_CHORDS
  const score = notate(performance, laidOut)
  const top = score.staves.find((staff) => !hidden.includes(staff)) ?? score.staves[0]
  return writtenChords(score, performance.chords, top).map((written, at) => {
    if (written.symbol === performance.chords[at]?.symbol) return written
    const chord = readChordSymbol(written.symbol)
    return chord ? { ...written, ...chord, tones: spellChord(chord.root, chord.quality) } : written
  })
}
