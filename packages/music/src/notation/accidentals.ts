import {
  keyScale,
  keySignature,
  spellScale,
  transposedKey,
  type Accidental,
  type Courtesy,
  type Key,
  type Letter,
  type SpelledNote,
} from '@piano/music'
import { type Score, type ScoreVoice, type StaffId, type WrittenNote } from './types'
import { writtenTransposition } from './written-pitch'

function keyAccidentals(key: Key): ReadonlyMap<Letter, Accidental> {
  return new Map(
    spellScale(key.tonic, keyScale(key)).map((tone) => [tone.note.letter, tone.note.accidental]),
  )
}

export function printedAccidentals(
  notes: readonly {
    spelled: SpelledNote
    octave: number
    continued: boolean
    courtesy?: Courtesy
  }[],
  key: Key,
): (Accidental | null)[] {
  const signature = keyAccidentals(key)
  const inBar = new Map<string, Accidental>()
  return notes.map(({ spelled, octave, continued, courtesy }) => {
    if (continued) return null
    const place = `${spelled.letter}${octave}`
    const current = inBar.get(place) ?? signature.get(spelled.letter) ?? 0
    if (spelled.accidental === current && !courtesy) return null
    inBar.set(place, spelled.accidental)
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
}

function respelledBar(
  voices: readonly ScoreVoice[],
  key: Key,
  before: ReadonlyMap<Letter, ReadonlyMap<number, Accidental>>,
  tiedInto: Map<number, Set<number>>,
  spelling: Spelling,
): { voices: ScoreVoice[]; altered: Map<Letter, Map<number, Accidental>> } {
  const signature = keyAccidentals(key)
  const continued = new Set<string>()
  voices.forEach((voice, v) => {
    let held = tiedInto.get(v) ?? new Set<number>()
    voice.events.forEach((event, e) => {
      if (event.kind !== 'notes') {
        held = new Set()
        return
      }
      event.notes.forEach((note, i) => {
        if (held.has(note.midi)) continued.add(`${v} ${e} ${i}`)
      })
      held = new Set(event.notes.filter((note) => note.tie).map((note) => note.midi))
    })
    tiedInto.set(v, held)
  })
  const placed: Placed[] = voices
    .flatMap((voice, v) =>
      voice.events.flatMap((event, e) =>
        event.kind === 'notes'
          ? event.notes.map((note, i) => ({ v, e, i, tick: event.tick, note }))
          : [],
      ),
    )
    .sort((a, b) => a.tick - b.tick)
  const stated = new Map<Letter, Map<number, Accidental>>()
  const changed = new Map<string, WrittenNote>()
  for (const { v, e, i, note } of placed) {
    const { letter, accidental } = note.spelled
    const octaves = stated.get(letter) ?? new Map<number, Accidental>()
    stated.set(letter, octaves)
    if (continued.has(`${v} ${e} ${i}`)) {
      if (note.accidental !== null) changed.set(`${v} ${e} ${i}`, { ...note, accidental: null })
      continue
    }
    if (spelling.accidentals === 'every') {
      if (note.accidental !== accidental || note.courtesy) {
        const { courtesy: _was, reminder: _reminded, ...plain } = note
        changed.set(`${v} ${e} ${i}`, { ...plain, accidental })
      }
      octaves.set(note.octave, accidental)
      continue
    }
    if (note.accidental !== null) {
      octaves.set(note.octave, note.accidental)
      continue
    }
    if (octaves.has(note.octave)) continue
    const otherOctave = [...octaves].some(([, was]) => was !== accidental)
    const lastBar = [...(before.get(letter) ?? new Map<number, Accidental>())].some(
      ([, was]) => was !== accidental,
    )
    if (spelling.courtesy === 'show' && (otherOctave || lastBar)) {
      if (!note.uncautioned)
        changed.set(`${v} ${e} ${i}`, { ...note, accidental, courtesy: true, reminder: true })
      octaves.set(note.octave, accidental)
    }
  }
  const altered = new Map<Letter, Map<number, Accidental>>()
  for (const [letter, octaves] of stated) {
    const home = signature.get(letter) ?? 0
    const off = new Map([...octaves].filter(([, accidental]) => accidental !== home))
    if (off.size > 0) altered.set(letter, off)
  }
  return {
    voices: voices.map((voice, v) => ({
      ...voice,
      events: voice.events.map((event, e) =>
        event.kind === 'notes'
          ? {
              ...event,
              notes: event.notes.map((note, i) => changed.get(`${v} ${e} ${i}`) ?? note),
            }
          : event,
      ),
    })),
    altered,
  }
}

export function respelledAccidentals(score: Score, spelling: Spelling): Score {
  if (spelling.accidentals === 'common' && spelling.courtesy === 'hide') return score
  const staves = new Map<StaffId, readonly ScoreVoice[][]>()
  for (const staff of score.staves) {
    let signature: number | undefined
    let before = new Map<Letter, Map<number, Accidental>>()
    const tiedInto = new Map<number, Set<number>>()
    staves.set(
      staff,
      score.measures.map((measure) => {
        const shift = writtenTransposition(score, measure, staff)
        const key = transposedKey(measure.key ?? score.key, shift)
        const changed = keySignature(key) !== signature
        signature = keySignature(key)
        const { voices, altered } = respelledBar(
          measure.staves[staff] ?? [],
          key,
          changed ? new Map() : before,
          tiedInto,
          spelling,
        )
        before = altered
        return voices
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
