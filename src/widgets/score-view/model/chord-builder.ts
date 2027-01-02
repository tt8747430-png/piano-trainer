import {
  isTableQuality,
  note,
  simplifyChord,
  spellChord,
  type Chord,
  type ChordQuality,
  type Letter,
  type SpelledNote,
  sameNote,
} from '@piano/music'

export const BUILDER_ACCIDENTALS = [-1, 0, 1] as const
type BuilderAccidental = (typeof BUILDER_ACCIDENTALS)[number]

export interface BuilderChoice {
  readonly letter: Letter
  readonly accidental: BuilderAccidental
  readonly quality: ChordQuality
  readonly inversion: number
  readonly otherBass?: SpelledNote | undefined
}

const MOST_BASSES = 4

export const bassesOf = (
  choice: Omit<BuilderChoice, 'inversion' | 'otherBass'>,
): readonly SpelledNote[] =>
  spellChord(note(choice.letter, choice.accidental), choice.quality)
    .slice(1, MOST_BASSES + 1)
    .map((tone) => tone.note)

export function builderChord(choice: BuilderChoice): Chord {
  const root = note(choice.letter, choice.accidental)
  const basses = bassesOf(choice)
  const bass = choice.otherBass ?? basses[Math.min(choice.inversion, basses.length) - 1]
  return bass && !sameNote(root, bass)
    ? { root, quality: choice.quality, bass }
    : { root, quality: choice.quality }
}

const isBuilderAccidental = (value: number): value is BuilderAccidental =>
  BUILDER_ACCIDENTALS.some((accidental) => accidental === value)

export function builderOf(chord: Chord | null): BuilderChoice {
  if (!chord || !isBuilderAccidental(chord.root.accidental))
    return { letter: 'C', accidental: 0, quality: 'maj', inversion: 0 }
  const choice = {
    letter: chord.root.letter,
    accidental: chord.root.accidental,
    quality: isTableQuality(chord.quality) ? chord.quality : simplifyChord(chord).quality,
  }
  const bass = chord.bass
  const at = bass ? bassesOf(choice).findIndex((each) => sameNote(each, bass)) : -1
  return { ...choice, inversion: at + 1, ...(bass && at < 0 ? { otherBass: bass } : {}) }
}
