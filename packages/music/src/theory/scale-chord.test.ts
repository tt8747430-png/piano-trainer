import { describe, expect, it } from 'vitest'
import { chordSymbol, spellChord } from './chord'
import { readChordSymbol } from './chord-symbol'
import { note, noteName, type SpelledNote } from './note'
import { SCALE_KINDS, scaleHasChords, type ScaleKind } from './scale'
import { scaleChords, type ChordNotes } from './scale-chord'

const SIZES: readonly ChordNotes[] = [3, 4, 5]
const ROOTS: readonly SpelledNote[] = [note('C'), note('B', -1), note('F', 1)]

const names = (root: SpelledNote, kind: ScaleKind, notes: ChordNotes) =>
  scaleChords(root, kind, notes)
    .map((chord) => noteName(chord.root) + chord.suffix)
    .join(' ')

const pitches = (tones: readonly { readonly pitchClass: number }[]) =>
  tones.map((tone) => tone.pitchClass).join(' ')

describe('the chords stacked on a scale', () => {
  it.each<[ScaleKind, ChordNotes, string]>([
    ['major', 3, 'C Dm Em F G Am B°'],
    ['major', 4, 'Cmaj7 Dm7 Em7 Fmaj7 G7 Am7 Bm7♭5'],
    ['major', 5, 'Cmaj9 Dm9 Em7♭9 Fmaj9 G9 Am9 Bm7♭5♭9'],
    ['harmonic', 4, 'Cm(maj7) Dm7♭5 E♭+maj7 Fm7 G7 A♭maj7 B°7'],
    ['harmonic', 5, 'Cm(maj9) Dm7♭5♭9 E♭+maj9 Fm9 G7♭9 A♭maj7#9 B°7♭9'],
  ])('are named on %s with %i notes: %s', (kind, notes, written) => {
    expect(names(note('C'), kind, notes)).toBe(written)
  })

  it.each(SCALE_KINDS.filter(scaleHasChords))('are read back from their names: %s', (kind) => {
    const lost = ROOTS.flatMap((root) =>
      SIZES.flatMap((notes) =>
        scaleChords(root, kind, notes).flatMap((chord) => {
          const symbol = noteName(chord.root) + chord.suffix
          const read = readChordSymbol(symbol)
          const same = read && pitches(spellChord(read.root, read.quality)) === pitches(chord.tones)
          return same ? [] : [`${symbol} as ${read ? chordSymbol(read) : 'nothing'}`]
        }),
      ),
    )
    expect(lost).toEqual([])
  })
})

describe('a root written with a flat keeps it', () => {
  it.each([
    ['Bb13(11)', null],
    ['Bb11', 'B♭11'],
    ['Bb5', 'B♭5'],
    ['Bb9', 'B♭9'],
    ['F#11', 'F#11'],
    ['Bbb7', 'B𝄫7'],
  ])('%s is read as %s', (typed, symbol) => {
    const chord = readChordSymbol(typed)
    expect(chord && chordSymbol(chord)).toBe(symbol)
  })
})
