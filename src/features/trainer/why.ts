import {
  INTERVALS,
  keyParam,
  keySignature,
  LETTERS,
  numeralChord,
  parseNumerals,
  printedChord,
  printedNote,
  scaleIntervals,
  signatureNotes,
  spellChord,
  spellScale,
  writtenOctave,
  type Key,
  type Midi,
  type NoteSpeller,
  type SpelledNote,
  type Tone,
} from '@/shared/lib/music'
import type { StaffId } from '@/shared/lib/notation'
import { cadenceNumerals } from './ladders/cadences'
import type { Question } from './round-machine'

type WhyKey =
  | 'chord'
  | 'inversion'
  | 'interval'
  | 'scale'
  | 'note'
  | 'signature'
  | 'noSignature'
  | 'degrees'
  | 'role'
  | 'progression'
  | 'cadence'

export interface LocalizedWhy {
  readonly key: WhyKey
  readonly values: Readonly<Record<string, string | number>>
}

const names = (notes: readonly SpelledNote[], spell: NoteSpeller) => notes.map(spell).join(' ')
const tones = (notes: readonly Tone[], spell: NoteSpeller) =>
  names(
    notes.map((tone) => tone.note),
    spell,
  )

function chordWhy(
  question: Extract<Question, { root: SpelledNote; quality: unknown }>,
  spell: NoteSpeller,
) {
  const { root, quality, tones: chord, inversion } = question
  const values = {
    notes: tones(chord, spell),
    formula: chord.map((tone) => tone.degree).join(' '),
    quality,
    root: printedNote(root),
  }
  const bass = inversion ? chord[inversion] : undefined
  return bass
    ? {
        key: 'inversion' as const,
        values: { ...values, position: inversion ?? 0, bass: spell(bass.note) },
      }
    : { key: 'chord' as const, values }
}

function intervalWhy(
  question: Extract<Question, { interval: unknown; low: Midi }>,
  spell: NoteSpeller,
): LocalizedWhy {
  const { steps } = INTERVALS[question.interval]
  const semitones = question.high - question.low
  const number = steps + 1 + (semitones >= 12 ? 7 : 0)
  return {
    key: 'interval',
    values: {
      low: spell(question.lowNote),
      high: spell(question.highNote),
      number,
      count: semitones,
      interval: question.interval,
    },
  }
}

function scaleWhy(
  root: SpelledNote,
  kind: Parameters<typeof spellScale>[1],
  spell: NoteSpeller,
): LocalizedWhy {
  const semitones = scaleIntervals(kind).map((interval) => interval.semitones)
  const steps = semitones.map((at, i) => (semitones[i + 1] ?? 12) - at)
  return {
    key: 'scale',
    values: {
      root: printedNote(root),
      notes: tones(spellScale(root, kind), spell),
      kind,
      steps: steps.join(' '),
    },
  }
}

const BOTTOM_LINE: Readonly<Record<'treble' | 'bass', number>> = {
  treble: 4 * 7 + 2,
  bass: 2 * 7 + 4,
}

function notePlace(key: Midi, spelled: SpelledNote, clef: StaffId): string {
  const bottom = BOTTOM_LINE[clef === 'bass' ? 'bass' : 'treble']
  const at = writtenOctave(key, spelled) * 7 + LETTERS.indexOf(spelled.letter) - bottom
  if (at >= 0 && at <= 8) return at % 2 === 0 ? `line${at / 2 + 1}` : `space${(at + 1) / 2}`
  if (at === -1) return 'under'
  if (at === 9) return 'over'
  const below = at < 0
  const past = below ? -at : at - 8
  return past % 2 === 0
    ? `${below ? 'ledgerBelow' : 'ledgerAbove'}:${past / 2}`
    : `${below ? 'byLedgerBelow' : 'byLedgerAbove'}:${(past - 1) / 2}`
}

function numeralTriad(numeral: string, key: Key) {
  const [read] = parseNumerals(numeral) ?? []
  if (!read) throw new RangeError(`${numeral} is not a numeral`)
  const chord = numeralChord(read, key, 'triads')
  return { chord, notes: spellChord(chord.root, chord.quality) }
}

export function whyAnswer(
  question: Question,
  shift = 0,
  spell: NoteSpeller = printedNote,
): LocalizedWhy {
  switch (question.mode) {
    case 'build-chord':
      if (question.cadence) {
        const { cadence, voicing, key } = question.cadence
        return {
          key: 'cadence',
          values: { cadence, numerals: cadenceNumerals(voicing), key: keyParam(key) },
        }
      }
      return chordWhy(question, spell)
    case 'name-chord':
    case 'chord-card':
      return chordWhy(question, spell)
    case 'name-interval':
    case 'build-interval':
    case 'interval-card':
      return intervalWhy(question, spell)
    case 'build-scale':
      return scaleWhy(question.root, question.kind, spell)
    case 'name-scale':
      return scaleWhy(question.root, question.kind, spell)
    case 'read-note':
      return {
        key: 'note',
        values: {
          note: `${spell(question.spelled)}${writtenOctave(question.key, question.spelled) + shift}`,
          clef: question.clef === 'bass' ? 'bass' : 'treble',
          place: notePlace(question.key, question.spelled, question.clef),
        },
      }
    case 'key-signature': {
      const count = keySignature(question.key)
      return count === 0
        ? { key: 'noSignature', values: { key: keyParam(question.key) } }
        : {
            key: 'signature',
            values: {
              key: keyParam(question.key),
              count: Math.abs(count),
              sign: count > 0 ? 'sharps' : 'flats',
              notes: names(signatureNotes(question.key), spell),
            },
          }
    }
    case 'key-degrees':
      return {
        key: 'degrees',
        values: { key: keyParam(question.key), notes: tones(question.notes, spell) },
      }
    case 'chord-role': {
      const { chord, notes } = numeralTriad(question.numeral, question.key)
      const { root } = chord
      const degree =
        ((LETTERS.indexOf(root.letter) - LETTERS.indexOf(question.key.tonic.letter) + 7) % 7) + 1
      return {
        key: 'role',
        values: {
          key: keyParam(question.key),
          numeral: question.numeral,
          degree,
          root: printedNote(root),
          notes: tones(notes, spell),
        },
      }
    }
    case 'name-progression': {
      const chords = question.line
        .split(' ')
        .map((numeral) => printedChord(numeralTriad(numeral, question.key).chord))
      return {
        key: 'progression',
        values: {
          key: keyParam(question.key),
          numerals: question.line.split(' ').join('–'),
          chords: chords.join(' – '),
        },
      }
    }
    case 'name-cadence':
    case 'cadence-card':
      return {
        key: 'cadence',
        values: {
          cadence: question.cadence,
          numerals: cadenceNumerals(question.voicing),
          key: keyParam(question.key),
        },
      }
  }
}
