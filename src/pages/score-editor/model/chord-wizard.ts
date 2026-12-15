import {
  isTableQuality,
  note,
  simplifyChord,
  spellChord,
  type Chord,
  type ChordQuality,
  type Letter,
  type SpelledNote,
} from '@/shared/lib/music'

export const WIZARD_ACCIDENTALS = [-1, 0, 1] as const
type WizardAccidental = (typeof WIZARD_ACCIDENTALS)[number]

export interface WizardChoice {
  readonly letter: Letter
  readonly accidental: WizardAccidental
  readonly quality: ChordQuality
  readonly inversion: number
}

const MOST_INVERSIONS = 4

export const bassesOf = (choice: Omit<WizardChoice, 'inversion'>): readonly SpelledNote[] =>
  spellChord(note(choice.letter, choice.accidental), choice.quality)
    .slice(1, MOST_INVERSIONS + 1)
    .map((tone) => tone.note)

export function wizardChord(choice: WizardChoice): Chord {
  const root = note(choice.letter, choice.accidental)
  const bass = choice.inversion > 0 ? bassesOf(choice)[choice.inversion - 1] : undefined
  return bass ? { root, quality: choice.quality, bass } : { root, quality: choice.quality }
}

const isWizardAccidental = (value: number): value is WizardAccidental =>
  WIZARD_ACCIDENTALS.some((accidental) => accidental === value)

export function wizardOf(chord: Chord | null): WizardChoice {
  if (!chord || !isWizardAccidental(chord.root.accidental))
    return { letter: 'C', accidental: 0, quality: 'maj', inversion: 0 }
  const choice = {
    letter: chord.root.letter,
    accidental: chord.root.accidental,
    quality: isTableQuality(chord.quality) ? chord.quality : simplifyChord(chord).quality,
  }
  const bass = chord.bass
  const at = bass
    ? bassesOf(choice).findIndex(
        (each) => each.letter === bass.letter && each.accidental === bass.accidental,
      )
    : -1
  return { ...choice, inversion: at + 1 }
}
