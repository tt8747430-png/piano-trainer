import {
  MICROTONE_CENTS,
  keyScale,
  keySignature,
  spellScale,
  transposedKey,
  type Accidental,
  type Courtesy,
  type Key,
  type Letter,
  type NoteMarks,
  type SpelledNote,
} from '@piano/music'
import type {
  AlteredBar,
  AlteredNote,
  AlteredStaves,
  Measure,
  Score,
  ScoreVoice,
  StaffId,
  WrittenNote,
} from './types'
import { writtenTransposition } from './written-pitch'

function keyAccidentals(key: Key): ReadonlyMap<Letter, Accidental> {
  return new Map(
    spellScale(key.tonic, keyScale(key)).map((tone) => [tone.note.letter, tone.note.accidental]),
  )
}

export const isMicrotonal = (marks: NoteMarks | undefined): boolean =>
  marks?.quarter !== undefined || marks?.microtone !== undefined

const SEMITONE_CENTS = 100

const alterationOf = (accidental: Accidental, marks: NoteMarks | undefined): number =>
  accidental +
  (marks?.quarter ?? 0) / 2 +
  (marks?.microtone ? MICROTONE_CENTS[marks.microtone] / SEMITONE_CENTS : 0)

export function printedAccidentals(
  notes: readonly {
    spelled: SpelledNote
    octave: number
    continued: boolean
    courtesy?: Courtesy
    marks?: NoteMarks | undefined
  }[],
  key: Key,
): (Accidental | null)[] {
  const signature = keyAccidentals(key)
  const inBar = new Map<string, number>()
  return notes.map(({ spelled, octave, continued, courtesy, marks }) => {
    if (continued) return null
    const place = `${spelled.letter}${octave}`
    const current = inBar.get(place) ?? signature.get(spelled.letter) ?? 0
    const alteration = alterationOf(spelled.accidental, marks)
    if (alteration === current && !courtesy) return null
    inBar.set(place, alteration)
    return spelled.accidental
  })
}

export const ACCIDENTAL_RULES = ['common', 'every'] as const
export type AccidentalRule = (typeof ACCIDENTAL_RULES)[number]
export const COURTESY_RULES = ['show', 'hide'] as const
export type CourtesyRule = (typeof COURTESY_RULES)[number]
export const QUARTER_TONE_SIGNS = ['stein', 'arrows'] as const
export type QuarterToneSigns = (typeof QUARTER_TONE_SIGNS)[number]

interface Spelling {
  readonly accidentals: AccidentalRule
  readonly courtesy: CourtesyRule
}

interface Placed {
  v: number
  e: number
  i: number
  tick: number
  note: WrittenNote
  marks: NoteMarks | undefined
}

const placedNotes = (voices: readonly ScoreVoice[]): Placed[] =>
  voices
    .flatMap((voice, v) =>
      voice.events.flatMap((event, e) =>
        event.kind === 'notes'
          ? event.notes.map((note, i) => ({ v, e, i, tick: event.tick, note, marks: event.marks }))
          : [],
      ),
    )
    .sort((a, b) => a.tick - b.tick)

function alteredIn(voices: readonly ScoreVoice[], key: Key): AlteredBar {
  const signature = keyAccidentals(key)
  const last = new Map<string, AlteredNote>()
  for (const { note, marks } of placedNotes(voices)) {
    const { letter, accidental } = note.spelled
    if (!note.continues)
      last.set(`${letter}${note.octave}`, {
        letter,
        octave: note.octave,
        alteration: alterationOf(accidental, marks),
      })
  }
  return {
    signature: keySignature(key),
    notes: [...last.values()].filter(
      ({ letter, alteration }) => alteration !== (signature.get(letter) ?? 0),
    ),
  }
}

const writtenKey = (score: Score, measure: Measure, staff: StaffId): Key =>
  transposedKey(measure.key ?? score.key, writtenTransposition(score, measure, staff))

export function alteredBefore(score: Score, bar: number): AlteredStaves | undefined {
  const before = score.measures[bar - 1]
  if (!before) return score.altered
  const staves = score.staves.flatMap((staff) => {
    const altered = alteredIn(before.staves[staff] ?? [], writtenKey(score, before, staff))
    return altered.notes.length > 0 ? [[staff, altered] as const] : []
  })
  return staves.length > 0 ? Object.fromEntries(staves) : undefined
}

function respelledBar(
  voices: readonly ScoreVoice[],
  before: readonly AlteredNote[],
  spelling: Spelling,
): ScoreVoice[] {
  const stated = new Map<Letter, Map<number, number>>()
  const changed = new Map<string, WrittenNote>()
  for (const { v, e, i, note, marks } of placedNotes(voices)) {
    const { letter, accidental } = note.spelled
    const octaves = stated.get(letter) ?? new Map<number, number>()
    stated.set(letter, octaves)
    if (note.continues) {
      if (note.accidental !== null) changed.set(`${v} ${e} ${i}`, { ...note, accidental: null })
      continue
    }
    const alteration = alterationOf(accidental, marks)
    if (spelling.accidentals === 'every') {
      if (note.accidental !== accidental || note.courtesy) {
        const { courtesy: _was, reminder: _reminded, ...plain } = note
        changed.set(`${v} ${e} ${i}`, { ...plain, accidental })
      }
      continue
    }
    if (note.accidental !== null) {
      octaves.set(note.octave, alteration)
      continue
    }
    if (octaves.has(note.octave)) continue
    const otherOctave = [...octaves.values()].some((was) => was !== alteration)
    const lastBar = before.some((was) => was.letter === letter && was.alteration !== alteration)
    if (spelling.courtesy === 'show' && (otherOctave || lastBar)) {
      if (!note.uncautioned)
        changed.set(`${v} ${e} ${i}`, { ...note, accidental, courtesy: true, reminder: true })
      octaves.set(note.octave, alteration)
    }
  }
  return voices.map((voice, v) => ({
    ...voice,
    events: voice.events.map((event, e) =>
      event.kind === 'notes'
        ? {
            ...event,
            notes: event.notes.map((note, i) => changed.get(`${v} ${e} ${i}`) ?? note),
          }
        : event,
    ),
  }))
}

export function respelledAccidentals(score: Score, spelling: Spelling): Score {
  if (spelling.accidentals === 'common' && spelling.courtesy === 'hide') return score
  const staves = new Map<StaffId, readonly ScoreVoice[][]>()
  for (const staff of score.staves) {
    let before = score.altered?.[staff]
    staves.set(
      staff,
      score.measures.map((measure) => {
        const voices = measure.staves[staff] ?? []
        const here = alteredIn(voices, writtenKey(score, measure, staff))
        const reminding = before?.signature === here.signature ? before.notes : []
        before = here
        return respelledBar(voices, reminding, spelling)
      }),
    )
  }
  return {
    ...score,
    measures: score.measures.map((measure, m) => ({
      ...measure,
      staves: {
        ...measure.staves,
        ...Object.fromEntries(
          score.staves.map((staff) => [
            staff,
            staves.get(staff)?.[m] ?? measure.staves[staff] ?? [],
          ]),
        ),
      },
    })),
  }
}
