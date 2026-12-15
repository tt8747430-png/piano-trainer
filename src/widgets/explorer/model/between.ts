import { chordSymbol, type Chord } from '@/shared/lib/music'

export const changesOf = (chords: readonly Chord[]): number[] =>
  chords.flatMap((chord, at) => {
    const next = chords[at + 1]
    return next && chordSymbol(next) !== chordSymbol(chord) ? [at] : []
  })
