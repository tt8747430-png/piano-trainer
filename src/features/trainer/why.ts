import {
  INTERVALS,
  intervalNumber,
  keySignature,
  LETTERS,
  printedChord,
  printedNote,
  scaleIntervals,
  signatureNotes,
  spellScale,
  writtenOctave,
  type ChordQuality,
  type Key,
  type Midi,
  type NoteSpeller,
  type ReferenceInterval,
  type ScaleKind,
  type SpelledNote,
  type Tone,
} from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import { cadenceNumerals, type Cadence } from './ladders/cadences'
import { numeralTriad } from './numeral-triad'
import type { ChordQuestion, IntervalQuestion, Question } from './round-machine'

export type ScaleStep = 1 | 2 | 3 | 4

interface StaffPlace {
  readonly at:
    | 'line'
    | 'space'
    | 'under'
    | 'over'
    | 'ledgerBelow'
    | 'byLedgerBelow'
    | 'ledgerAbove'
    | 'byLedgerAbove'
  readonly count: number
}

export type Why =
  | {
      readonly kind: 'chord'
      readonly root: SpelledNote
      readonly quality: ChordQuality
      readonly notes: string
      readonly formula: string
      readonly inverted: { readonly position: number; readonly bass: SpelledNote } | null
    }
  | {
      readonly kind: 'interval'
      readonly interval: ReferenceInterval
      readonly low: SpelledNote
      readonly high: SpelledNote
      readonly number: number
      readonly semitones: number
    }
  | {
      readonly kind: 'scale'
      readonly root: SpelledNote
      readonly scale: ScaleKind
      readonly notes: string
      readonly steps: readonly ScaleStep[]
    }
  | {
      readonly kind: 'note'
      readonly note: string
      readonly clef: 'treble' | 'bass'
      readonly place: StaffPlace
    }
  | {
      readonly kind: 'signature'
      readonly key: Key
      readonly sign: 'sharps' | 'flats'
      readonly count: number
      readonly notes: string
    }
  | { readonly kind: 'noSignature'; readonly key: Key }
  | { readonly kind: 'degrees'; readonly key: Key; readonly notes: string }
  | {
      readonly kind: 'role'
      readonly key: Key
      readonly numeral: string
      readonly degree: number
      readonly root: SpelledNote
      readonly notes: string
    }
  | {
      readonly kind: 'progression'
      readonly key: Key
      readonly numerals: string
      readonly chords: string
    }
  | { readonly kind: 'cadence'; readonly cadence: Cadence; readonly numerals: string }
  | { readonly kind: 'term'; readonly term: string }

const names = (notes: readonly SpelledNote[], spell: NoteSpeller) => notes.map(spell).join(' ')
const tones = (notes: readonly Tone[], spell: NoteSpeller) =>
  names(
    notes.map((tone) => tone.note),
    spell,
  )

function chordWhy(
  { root, quality, tones: chord, inversion }: ChordQuestion,
  spell: NoteSpeller,
): Why {
  const bass = inversion ? chord[inversion] : undefined
  return {
    kind: 'chord',
    root,
    quality,
    notes: tones(chord, spell),
    formula: chord.map((tone) => tone.degree).join(' '),
    inverted: inversion && bass ? { position: inversion, bass: bass.note } : null,
  }
}

const intervalWhy = ({ interval, low, high, lowNote, highNote }: IntervalQuestion): Why => ({
  kind: 'interval',
  interval,
  low: lowNote,
  high: highNote,
  number: intervalNumber(INTERVALS[interval]),
  semitones: high - low,
})

const isScaleStep = (semitones: number): semitones is ScaleStep =>
  Number.isInteger(semitones) && semitones >= 1 && semitones <= 4

export function scaleSteps(kind: ScaleKind): readonly ScaleStep[] {
  const semitones = scaleIntervals(kind).map((interval) => interval.semitones)
  return semitones.map((at, i) => {
    const step = (semitones[i + 1] ?? 12) - at
    if (!isScaleStep(step)) throw new RangeError(`${kind} has a step of ${step} semitones`)
    return step
  })
}

const scaleWhy = (root: SpelledNote, scale: ScaleKind, spell: NoteSpeller): Why => ({
  kind: 'scale',
  root,
  scale,
  notes: tones(spellScale(root, scale), spell),
  steps: scaleSteps(scale),
})

const BOTTOM_LINE: Readonly<Record<'treble' | 'bass', number>> = {
  treble: 4 * 7 + 2,
  bass: 2 * 7 + 4,
}

function notePlace(key: Midi, spelled: SpelledNote, clef: 'treble' | 'bass'): StaffPlace {
  const at = writtenOctave(key, spelled) * 7 + LETTERS.indexOf(spelled.letter) - BOTTOM_LINE[clef]
  if (at >= 0 && at <= 8)
    return at % 2 === 0 ? { at: 'line', count: at / 2 + 1 } : { at: 'space', count: (at + 1) / 2 }
  if (at === -1) return { at: 'under', count: 0 }
  if (at === 9) return { at: 'over', count: 0 }
  const below = at < 0
  const past = below ? -at : at - 8
  return past % 2 === 0
    ? { at: below ? 'ledgerBelow' : 'ledgerAbove', count: past / 2 }
    : { at: below ? 'byLedgerBelow' : 'byLedgerAbove', count: (past - 1) / 2 }
}

const clefOf = (staff: StaffId): 'treble' | 'bass' => (staff === 'bass' ? 'bass' : 'treble')

export function whyAnswer(question: Question, shift = 0, spell: NoteSpeller = printedNote): Why {
  switch (question.mode) {
    case 'build-chord':
      if (question.cadence) {
        const { cadence, voicing } = question.cadence
        return { kind: 'cadence', cadence, numerals: cadenceNumerals(voicing) }
      }
      return chordWhy(question, spell)
    case 'name-chord':
    case 'chord-card':
      return chordWhy(question, spell)
    case 'name-interval':
    case 'build-interval':
    case 'interval-card':
      return intervalWhy(question)
    case 'build-scale':
    case 'name-scale':
      return scaleWhy(question.root, question.kind, spell)
    case 'read-note': {
      const clef = clefOf(question.clef)
      return {
        kind: 'note',
        note: `${spell(question.spelled)}${writtenOctave(question.key, question.spelled) + shift}`,
        clef,
        place: notePlace(question.key, question.spelled, clef),
      }
    }
    case 'key-signature': {
      const count = keySignature(question.key)
      return count === 0
        ? { kind: 'noSignature', key: question.key }
        : {
            kind: 'signature',
            key: question.key,
            count: Math.abs(count),
            sign: count > 0 ? 'sharps' : 'flats',
            notes: names(signatureNotes(question.key), spell),
          }
    }
    case 'key-degrees':
      return { kind: 'degrees', key: question.key, notes: tones(question.notes, spell) }
    case 'chord-role': {
      const { chord, notes } = numeralTriad(question.numeral, question.key)
      const { root } = chord
      return {
        kind: 'role',
        key: question.key,
        numeral: question.numeral,
        degree:
          ((LETTERS.indexOf(root.letter) - LETTERS.indexOf(question.key.tonic.letter) + 7) % 7) + 1,
        root,
        notes: tones(notes, spell),
      }
    }
    case 'name-progression': {
      const numerals = question.line.split(' ')
      return {
        kind: 'progression',
        key: question.key,
        numerals: numerals.join('–'),
        chords: numerals
          .map((numeral) => printedChord(numeralTriad(numeral, question.key).chord))
          .join(' – '),
      }
    }
    case 'name-cadence':
    case 'cadence-card':
      return {
        kind: 'cadence',
        cadence: question.cadence,
        numerals: cadenceNumerals(question.voicing),
      }
    case 'name-term':
      return { kind: 'term', term: question.term }
  }
}
