import {
  MICROTONE_CENTS,
  keyScale,
  keySignature,
  sameKey,
  spellScale,
  transposedKey,
  writtenOctave,
  writtenShift,
  type Accidental,
  type Courtesy,
  type GraceNote,
  type Key,
  type Letter,
  type NoteMarks,
  type SpelledNote,
  type Tick,
} from '@piano/music'
import {
  type AlteredBar,
  type AlteredNote,
  type AlteredStaves,
  type Measure,
  type NotesEvent,
  type PrintedSign,
  type Score,
  type ScoreVoice,
  type StaffId,
  type WrittenNote,
  switchesOn,
} from './types'
import { writtenTransposition } from './written-pitch'

function keyAccidentals(key: Key): ReadonlyMap<Letter, Accidental> {
  return new Map(
    spellScale(key.tonic, keyScale(key)).map((tone) => [tone.note.letter, tone.note.accidental]),
  )
}

export const graceOctave = (grace: GraceNote, marks: NoteMarks | undefined): number =>
  writtenOctave(grace.midi, grace.spelled) + writtenShift(marks) / 12

interface Sounding {
  readonly spelled: SpelledNote
  readonly octave: number
  readonly continued: boolean
  readonly courtesy?: Courtesy
  readonly marks?: NoteMarks | undefined
}

export const soundingGraces = (marks: NoteMarks | undefined): Sounding[] =>
  (marks?.grace ?? []).map((grace) => ({
    spelled: grace.spelled,
    octave: graceOctave(grace, marks),
    continued: false,
  }))

export const gracesFirst = (
  a: { readonly tick: number; readonly grace: boolean },
  b: { readonly tick: number; readonly grace: boolean },
): number => a.tick - b.tick || Number(b.grace) - Number(a.grace)

export const isMicrotonal = (marks: NoteMarks | undefined): boolean =>
  marks?.quarter !== undefined || marks?.microtone !== undefined

const SEMITONE_CENTS = 100

const alterationOf = (accidental: Accidental, marks: NoteMarks | undefined): number =>
  accidental +
  (marks?.quarter ?? 0) / 2 +
  (marks?.microtone ? MICROTONE_CENTS[marks.microtone] / SEMITONE_CENTS : 0)

export interface KeyFrom {
  readonly from: Tick
  readonly key: Key
}

export const keyChanges = (
  opening: Key,
  later: readonly KeyFrom[],
): readonly [KeyFrom, ...KeyFrom[]] => {
  let now = opening
  const changes = later.filter(({ key }) => {
    const changed = !sameKey(key, now)
    now = key
    return changed
  })
  return [{ from: -Infinity, key: opening }, ...changes]
}

export function printedAccidentals(
  notes: readonly (Sounding & { readonly tick: Tick })[],
  keys: readonly KeyFrom[],
): (Accidental | null)[] {
  let at = -1
  let signature: ReadonlyMap<Letter, Accidental> = new Map()
  const inBar = new Map<string, number>()
  return notes.map(({ tick, spelled, octave, continued, courtesy, marks }) => {
    const now = keys.findLastIndex(({ from }) => from <= tick)
    const { key } = keys[now] ?? {}
    if (key && now !== at) {
      at = now
      signature = keyAccidentals(key)
      inBar.clear()
    }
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

type Signed = PrintedSign & Pick<WrittenNote, 'spelled' | 'octave' | 'continues' | 'uncautioned'>

interface Placed {
  readonly key: string
  readonly tick: number
  readonly grace: boolean
  readonly note: Signed
  readonly marks: NoteMarks | undefined
}

const noteKey = (v: number, e: number, i: number) => `${v} ${e} ${i}`
const graceKey = (v: number, e: number, i: number) => `${v} ${e} grace${i}`

const signedGraces = ({ marks, graceSigns }: NotesEvent): Signed[] =>
  soundingGraces(marks).map(({ spelled, octave }, i) => ({
    spelled,
    octave,
    ...(graceSigns?.[i] ?? { accidental: null }),
  }))

const placedNotes = (voices: readonly ScoreVoice[]): Placed[] =>
  voices
    .flatMap((voice, v) =>
      voice.events.flatMap((event, e) =>
        event.kind === 'notes'
          ? [
              ...signedGraces(event).map((note, i) => ({
                key: graceKey(v, e, i),
                tick: event.tick,
                grace: true,
                note,
                marks: undefined,
              })),
              ...event.notes.map((note, i) => ({
                key: noteKey(v, e, i),
                tick: event.tick,
                grace: false,
                note,
                marks: event.marks,
              })),
            ]
          : [],
      ),
    )
    .sort(gracesFirst)

function alteredIn(voices: readonly ScoreVoice[], key: Key): AlteredBar {
  const signature = keyAccidentals(key)
  const last = new Map<string, AlteredNote>()
  for (const { note, marks } of placedNotes(voices)) {
    const { letter, accidental } = note.spelled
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

const writtenKey = (score: Score, measure: Measure, staff: StaffId, tick?: Tick): Key =>
  transposedKey(measure.key ?? score.key, writtenTransposition(score, measure, staff, tick))

const writtenKeys = (score: Score, measure: Measure, staff: StaffId) =>
  keyChanges(
    writtenKey(score, measure, staff),
    switchesOn(measure, staff).map(({ tick }) => ({
      from: tick,
      key: writtenKey(score, measure, staff, tick),
    })),
  )

const voicesFrom = (voices: readonly ScoreVoice[], tick: Tick): readonly ScoreVoice[] =>
  voices.map((voice) => ({ ...voice, events: voice.events.filter((each) => each.tick >= tick) }))

function alteredAtEnd(score: Score, measure: Measure, staff: StaffId): AlteredBar {
  const [opening, ...later] = writtenKeys(score, measure, staff)
  const { from, key } = later.at(-1) ?? opening
  return alteredIn(voicesFrom(measure.staves[staff] ?? [], from), key)
}

export function alteredBefore(score: Score, bar: number): AlteredStaves | undefined {
  const before = score.measures[bar - 1]
  if (!before) return score.altered
  const staves = score.staves.flatMap((staff) => {
    const altered = alteredAtEnd(score, before, staff)
    return altered.notes.length > 0 ? [[staff, altered] as const] : []
  })
  return staves.length > 0 ? Object.fromEntries(staves) : undefined
}

function withSign<Note extends PrintedSign>(note: Note, sign: PrintedSign | undefined) {
  if (!sign) return note
  const { accidental: _was, courtesy: _bracketed, reminder: _reminded, ...own } = note
  return { ...own, ...sign }
}

function respelledBar(
  voices: readonly ScoreVoice[],
  before: readonly AlteredNote[],
  spelling: Spelling,
  switched: readonly Tick[],
): ScoreVoice[] {
  let at = -1
  let reminding = before
  const stated = new Map<Letter, Map<number, number>>()
  const changed = new Map<string, PrintedSign>()
  for (const { key, tick, note, marks } of placedNotes(voices)) {
    const now = switched.findLastIndex((from) => from <= tick)
    if (now !== at) {
      at = now
      reminding = []
      stated.clear()
    }
    const { letter, accidental } = note.spelled
    const octaves = stated.get(letter) ?? new Map<number, number>()
    stated.set(letter, octaves)
    if (note.continues) {
      if (note.accidental !== null) changed.set(key, { accidental: null })
      continue
    }
    const alteration = alterationOf(accidental, marks)
    if (spelling.accidentals === 'every') {
      if (note.accidental !== accidental || note.courtesy) changed.set(key, { accidental })
      continue
    }
    if (note.accidental !== null) {
      octaves.set(note.octave, alteration)
      continue
    }
    if (octaves.has(note.octave)) continue
    const otherOctave = [...octaves.values()].some((was) => was !== alteration)
    const lastBar = reminding.some((was) => was.letter === letter && was.alteration !== alteration)
    if (spelling.courtesy === 'show' && (otherOctave || lastBar)) {
      if (!note.uncautioned) changed.set(key, { accidental, courtesy: true, reminder: true })
      octaves.set(note.octave, alteration)
    }
  }
  return voices.map((voice, v) => ({
    ...voice,
    events: voice.events.map((event, e) =>
      event.kind === 'notes'
        ? {
            ...event,
            ...(event.graceSigns && {
              graceSigns: event.graceSigns.map((sign, i) =>
                withSign(sign, changed.get(graceKey(v, e, i))),
              ),
            }),
            notes: event.notes.map((note, i) => withSign(note, changed.get(noteKey(v, e, i)))),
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
        const [opening, ...later] = writtenKeys(score, measure, staff)
        const reminding = before?.signature === keySignature(opening.key) ? before.notes : []
        before = alteredAtEnd(score, measure, staff)
        return respelledBar(
          voices,
          reminding,
          spelling,
          later.map(({ from }) => from),
        )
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
