import { readChordSymbol, spellChord, transposedKey } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import {
  notate,
  writtenChords,
  writtenTransposition,
  type NotationLayout,
  type StaffId,
} from '@piano/music/notation'
import type { ChosenInversions } from '@/entities/diagram-inversion'
import { chordSummary, type DiagramChord } from '@/features/playback'

export function printedDiagrams(
  performance: Performance,
  chosen: ChosenInversions = {},
  laidOut: NotationLayout | undefined = {},
  hidden: readonly StaffId[] = [],
): readonly DiagramChord[] {
  if (laidOut.chords === false) return []
  const score = notate(performance, laidOut)
  const top = score.staves.find((staff) => !hidden.includes(staff)) ?? score.staves[0]
  const [opening] = score.measures
  const shift = opening && top !== undefined ? writtenTransposition(score, opening, top) : 0
  const written = writtenChords(score, performance.chords, top)
  const chords = written.map((mark, at) => {
    if (mark.symbol === performance.chords[at]?.symbol) return mark
    const chord = readChordSymbol(mark.symbol)
    return chord ? { ...mark, ...chord, tones: spellChord(chord.root, chord.quality) } : mark
  })
  const chosenAsWritten = Object.fromEntries(
    performance.chords.flatMap(({ symbol }, at) => {
      const inversion = chosen[symbol]
      const as = written[at]?.symbol
      return inversion === undefined || as === undefined ? [] : [[as, inversion]]
    }),
  )
  const key = shift === 0 ? performance.key : transposedKey(performance.key, shift)
  return chordSummary({ ...performance, key, chords }, chosenAsWritten)
}
