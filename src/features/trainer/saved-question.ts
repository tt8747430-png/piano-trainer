import { isOneOf } from '@piano/ui/lib'
import {
  CHORD_QUALITIES,
  INTERVAL_GROUPS,
  isSkillId,
  midi,
  parseKey,
  parseNoteName,
  SCALE_KINDS,
  type Key,
  type SpelledNote,
} from '@piano/music'
import { isStaffId } from '@piano/music/notation'
import { INTERVAL_WAYS } from '@/shared/lib/schedule'
import {
  buildScale,
  chordQuestion,
  chordRole,
  intervalQuestion,
  keyDegrees,
  keySignatureQuestion,
  nameProgression,
  nameScale,
} from './draw'
import { CADENCES, voiceCadence } from './ladders/cadences'
import type { ChordQuestion, IntervalQuestion, Question } from './round-machine'
import { isCardSide } from './trainer-view'

type Field = string | number | boolean | null | readonly Field[]

const noteText = (spelled: SpelledNote): string =>
  spelled.letter + (spelled.accidental < 0 ? 'b' : '#').repeat(Math.abs(spelled.accidental))

const keyText = (key: Key): string => noteText(key.tonic) + (key.minor ? 'm' : '')

const chordFields = (question: ChordQuestion): Field[] => [
  question.skill ?? null,
  noteText(question.root),
  question.quality,
  question.inversion,
]

const intervalFields = (question: IntervalQuestion): Field[] => [
  question.interval,
  question.low,
  noteText(question.lowNote),
  question.way,
]

const descends = (keys: readonly number[]): boolean =>
  keys.length > 1 && (keys[0] ?? 0) > (keys.at(-1) ?? 0)

function fieldsOf(question: Question): Field[] {
  switch (question.mode) {
    case 'build-chord': {
      const { cadence } = question
      return [
        question.mode,
        ...chordFields(question),
        cadence ? [cadence.cadence, keyText(cadence.key), cadence.at] : null,
      ]
    }
    case 'name-chord':
      return [
        question.mode,
        ...chordFields(question),
        question.options,
        question.heard,
        question.arpeggio,
      ]
    case 'chord-card':
      return [question.mode, ...chordFields(question), question.show]
    case 'build-scale':
      return [question.mode, question.skill ?? null, noteText(question.root), question.kind]
    case 'name-interval':
      return [question.mode, ...intervalFields(question), question.heard, question.options]
    case 'build-interval':
      return [question.mode, ...intervalFields(question)]
    case 'interval-card':
      return [question.mode, ...intervalFields(question), question.show]
    case 'name-scale':
      return [
        question.mode,
        noteText(question.root),
        question.kind,
        descends(question.keys),
        question.options,
      ]
    case 'read-note':
      return [question.mode, question.key, noteText(question.spelled), question.clef]
    case 'key-signature':
      return [question.mode, keyText(question.key), question.ask, question.options]
    case 'key-degrees':
      return [question.mode, keyText(question.key)]
    case 'name-progression':
      return [question.mode, keyText(question.key), question.line, question.options]
    case 'name-cadence':
      return [
        question.mode,
        keyText(question.key),
        question.cadence,
        question.heard,
        question.options,
      ]
    case 'cadence-card':
      return [question.mode, keyText(question.key), question.cadence, question.show]
    case 'chord-role':
      return [question.mode, keyText(question.key), question.numeral, question.options]
    case 'name-term':
      return [question.mode, question.term, question.options]
  }
}

export const savedOf = (question: Question): string => JSON.stringify(fieldsOf(question))

class Unreadable extends Error {}

const isString = (value: unknown): value is string => typeof value === 'string'
const isList = (value: unknown): value is readonly unknown[] => Array.isArray(value)
const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean'
const isKey = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 127
const isInversion = (value: unknown): value is number | null =>
  value === null || (typeof value === 'number' && Number.isInteger(value) && value >= 0)
const isQuality = isOneOf(CHORD_QUALITIES)
const isScaleKind = isOneOf(SCALE_KINDS)
const isInterval = isOneOf([...INTERVAL_GROUPS.simple, ...INTERVAL_GROUPS.compound])
const isWay = isOneOf(INTERVAL_WAYS)
const isCadence = isOneOf(CADENCES)
const isAsk = isOneOf(['count', 'name'] as const)
const isCadenceSide = isOneOf(['name', 'staff'] as const)
const isAt = isOneOf([0, 1] as const)

function fieldReader(values: readonly unknown[]) {
  let at = 0
  const take = <T>(is: (value: unknown) => value is T): T => {
    const value = values[at++]
    if (!is(value)) throw new Unreadable(`Field ${at - 1} does not read`)
    return value
  }
  const list = <T>(is: (value: unknown) => value is T): readonly T[] => {
    const value = take(isList)
    if (!value.every(is)) throw new Unreadable(`Field ${at - 1} is no list`)
    return value
  }
  const note = (): SpelledNote => {
    const spelled = parseNoteName(take(isString))
    if (!spelled) throw new Unreadable(`Field ${at - 1} is no note`)
    return spelled
  }
  const key = (): Key => {
    const read = parseKey(take(isString))
    if (!read || read.open) throw new Unreadable(`Field ${at - 1} is no key`)
    return read
  }
  const skill = () => {
    const value = values[at++]
    if (value === null) return undefined
    if (!isSkillId(value)) throw new Unreadable(`Field ${at - 1} is no skill`)
    return value
  }
  const ended = <Q>(question: Q): Q => {
    if (at !== values.length) throw new Unreadable(`${values.length - at} fields left over`)
    return question
  }
  return { take, list, note, key, skill, ended, next: () => values[at++] }
}

type FieldReader = ReturnType<typeof fieldReader>

function chordOf(read: FieldReader): ChordQuestion {
  const skill = read.skill()
  const root = read.note()
  const quality = read.take(isQuality)
  const inversion = read.take(isInversion)
  const chord = chordQuestion({ root, quality, inversion }, skill)
  if (inversion !== null && inversion >= chord.tones.length)
    throw new Unreadable(`${chord.symbol} has no inversion ${inversion}`)
  return chord
}

function intervalOf(read: FieldReader): IntervalQuestion {
  const interval = read.take(isInterval)
  const low = midi(read.take(isKey))
  return intervalQuestion(interval, low, read.note(), read.take(isWay))
}

function cadenceChordOf(value: unknown) {
  if (value === null) return {}
  if (!isList(value)) throw new Unreadable('The cadence does not read')
  const read = fieldReader(value)
  const cadence = read.take(isCadence)
  const key = read.key()
  const at = read.take(isAt)
  return { cadence: read.ended({ cadence, key, at, voicing: voiceCadence(cadence, key) }) }
}

function questionFrom(values: readonly unknown[]): Question {
  const read = fieldReader(values)
  const mode = read.take(isString)
  switch (mode) {
    case 'build-chord': {
      const chord = chordOf(read)
      return read.ended({ mode, ...chord, ...cadenceChordOf(read.next()) })
    }
    case 'name-chord': {
      const chord = chordOf(read)
      const options = read.list(isString)
      const heard = read.take(isBoolean)
      return read.ended({ mode, ...chord, options, heard, arpeggio: read.take(isBoolean) })
    }
    case 'chord-card':
      return read.ended({ mode, ...chordOf(read), show: read.take(isCardSide) })
    case 'build-scale': {
      const skill = read.skill()
      const root = read.note()
      return read.ended(buildScale(root, read.take(isScaleKind), skill))
    }
    case 'name-interval': {
      const interval = intervalOf(read)
      const heard = read.take(isBoolean)
      return read.ended({ mode, ...interval, heard, options: read.list(isInterval) })
    }
    case 'build-interval':
      return read.ended({ mode, ...intervalOf(read) })
    case 'interval-card':
      return read.ended({ mode, ...intervalOf(read), show: read.take(isCardSide) })
    case 'name-scale': {
      const root = read.note()
      const kind = read.take(isScaleKind)
      const descending = read.take(isBoolean)
      return read.ended(nameScale(root, kind, descending, read.list(isScaleKind)))
    }
    case 'read-note': {
      const key = midi(read.take(isKey))
      const spelled = read.note()
      return read.ended({ mode, key, spelled, clef: read.take(isStaffId) })
    }
    case 'key-signature': {
      const key = read.key()
      const ask = read.take(isAsk)
      return read.ended(keySignatureQuestion(key, ask, read.list(isString)))
    }
    case 'key-degrees':
      return read.ended(keyDegrees(read.key()))
    case 'name-progression': {
      const key = read.key()
      const line = read.take(isString)
      return read.ended(nameProgression(key, line, read.list(isString)))
    }
    case 'name-cadence': {
      const key = read.key()
      const cadence = read.take(isCadence)
      const heard = read.take(isBoolean)
      const options = read.list(isCadence)
      return read.ended({ mode, key, cadence, voicing: voiceCadence(cadence, key), heard, options })
    }
    case 'cadence-card': {
      const key = read.key()
      const cadence = read.take(isCadence)
      const show = read.take(isCadenceSide)
      return read.ended({ mode, key, cadence, voicing: voiceCadence(cadence, key), show })
    }
    case 'chord-role': {
      const key = read.key()
      const numeral = read.take(isString)
      return read.ended(chordRole(key, numeral, read.list(isString)))
    }
    case 'name-term': {
      const term = read.take(isString)
      return read.ended({ mode, term, options: read.list(isString) })
    }
  }
  throw new Unreadable(`No question asks ${mode}`)
}

export function questionOf(asked: string): Question | null {
  try {
    const parsed: unknown = JSON.parse(asked)
    return isList(parsed) ? questionFrom(parsed) : null
  } catch {
    return null
  }
}
