import {
  CHORD_QUALITIES,
  MIDDLE_C,
  chordFamily,
  chordSkill,
  chordSymbol,
  INTERVAL_GROUPS,
  INTERVALS,
  keyParam,
  keySignature,
  keyScale,
  midi,
  numeralChord,
  parseNumerals,
  PITCH_CLASSES,
  keyFrom,
  pitchClassOf,
  placeScale,
  qualityRootSpelling,
  sameKey,
  plainestRootSpelling,
  sameNote,
  scaleRootSpelling,
  skillOf,
  spellAbove,
  spellChord,
  spellScale,
  type ChordQuality,
  type ReferenceInterval,
  type Key,
  type Midi,
  type PitchClass,
  type ScaleKind,
  type SkillId,
  type SpelledNote,
  isTableQuality,
} from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import type { IntervalWay } from '@/shared/lib/schedule'
import { cadenceIn, cadencePlays, voiceCadence, type Cadence } from './ladders/cadences'
import { EAR_SCALES } from './ladders/ear'
import { placedTriad } from './numeral-triad'
import type { ChordQuestion, IntervalQuestion, Question } from './round-machine'
import type { CardSide, Drill } from './trainer-view'

export interface ChordItem {
  readonly root: SpelledNote
  readonly quality: ChordQuality
  readonly inversion: number | null
}

export interface ReadNote {
  readonly key: Midi
  readonly spelled: SpelledNote
  readonly clef: StaffId
}

export type Asks =
  | {
      readonly kind: 'skills'
      readonly skills: readonly SkillId[]
      readonly roots?: readonly PitchClass[]
      readonly ordered?: boolean
    }
  | {
      readonly kind: 'chords'
      readonly drill: Drill
      readonly chords: readonly ChordItem[]
      readonly ordered?: boolean
      readonly show?: CardSide
      readonly arpeggio?: boolean
    }
  | {
      readonly kind: 'intervals'
      readonly drill: Drill
      readonly intervals: readonly ReferenceInterval[]
      readonly ways: readonly IntervalWay[]
      readonly roots?: readonly SpelledNote[]
      readonly show?: CardSide
    }
  | { readonly kind: 'scales'; readonly kinds: readonly ScaleKind[]; readonly descending: boolean }
  | { readonly kind: 'notes'; readonly notes: readonly ReadNote[] }
  | { readonly kind: 'signatures'; readonly keys: readonly Key[] }
  | { readonly kind: 'degrees'; readonly keys: readonly Key[] }
  | { readonly kind: 'roles'; readonly keys: readonly Key[]; readonly numerals: readonly string[] }
  | {
      readonly kind: 'progressions'
      readonly keys: readonly Key[]
      readonly lines: readonly string[]
    }
  | {
      readonly kind: 'cadences'
      readonly drill: Drill
      readonly keys: readonly Key[]
      readonly cadences: readonly Cadence[]
      readonly show?: 'name' | 'staff'
    }
  | { readonly kind: 'terms'; readonly terms: readonly string[] }

const numeralKeys = (numeral: string, key: Key): Midi[] =>
  placedTriad(numeral, key).map((tone) => tone.midi)

const DRAWS = 8
const OPTIONS = 4
const EAR_LOW = midi(55)

function itemAt<T>(items: readonly T[], index: number): T {
  const item = items[index]
  if (item === undefined) throw new RangeError(`No item ${index} of ${items.length}`)
  return item
}

const pick = <T>(items: readonly T[], random: () => number): T =>
  itemAt(items, Math.min(items.length - 1, Math.floor(random() * items.length)))

const shuffled = <T>(items: readonly T[], random: () => number): T[] =>
  items
    .map((item) => ({ item, key: random() }))
    .sort((a, b) => a.key - b.key)
    .map(({ item }) => item)

const withOthers = <T>(answer: T, others: readonly T[], order: readonly T[]): T[] =>
  [answer, ...[...new Set(others)].filter((other) => other !== answer).slice(0, OPTIONS - 1)].sort(
    (a, b) => order.indexOf(a) - order.indexOf(b),
  )

const earOptions = <T>(answer: T, own: readonly T[], all: readonly T[], random: () => number) => {
  const others = own.filter((each) => each !== answer)
  return withOthers(answer, shuffled(others.length > 0 ? others : all, random), all)
}

const EAR_INTERVALS: readonly ReferenceInterval[] = [
  ...INTERVAL_GROUPS.simple.slice(1),
  ...INTERVAL_GROUPS.compound,
]

export function chordQuestion(item: ChordItem, skill: SkillId | undefined): ChordQuestion {
  const tones = spellChord(item.root, item.quality)
  const bass = item.inversion ? tones[item.inversion]?.note : undefined
  return {
    ...(skill ? { skill } : {}),
    root: item.root,
    quality: item.quality,
    symbol: chordSymbol({ root: item.root, quality: item.quality, ...(bass ? { bass } : {}) }),
    tones,
    inversion: item.inversion,
  }
}

function nameOptions(
  question: ChordQuestion,
  asked: readonly ChordQuality[],
  random: () => number,
) {
  const family = chordFamily(question.quality)
  const qualities = [
    ...shuffled([...new Set(asked)], random),
    ...shuffled(
      CHORD_QUALITIES.filter((q) => chordFamily(q) === family),
      random,
    ),
    ...shuffled(
      CHORD_QUALITIES.filter((q) => chordFamily(q) !== family),
      random,
    ),
  ].filter(
    (quality) =>
      quality !== question.quality &&
      (question.inversion === null ||
        spellChord(question.root, quality).length > question.inversion),
  )
  const symbolOf = (quality: ChordQuality) =>
    chordQuestion({ root: question.root, quality, inversion: question.inversion }, undefined).symbol
  const soundOf = (quality: ChordQuality) =>
    spellChord(question.root, quality)
      .map((tone) => tone.pitchClass)
      .toSorted((x, y) => x - y)
      .join(' ')
  const heard = new Set([soundOf(question.quality)])
  const others = qualities
    .filter((quality) => {
      const sound = soundOf(quality)
      if (heard.has(sound)) return false
      heard.add(sound)
      return true
    })
    .map(symbolOf)
  return withOthers(
    question.symbol,
    others,
    CHORD_QUALITIES.filter(
      (quality) => quality === question.quality || qualities.includes(quality),
    ).map(symbolOf),
  )
}

function chordRound(
  asks: Extract<Asks, { kind: 'chords' }>,
  item: ChordItem,
  random: () => number,
): Question {
  const chord = chordQuestion(item, chordSkill(item.quality))
  const { skill: _rated, ...unrated } = chord
  switch (asks.drill) {
    case 'entry':
      return { mode: 'build-chord', ...chord }
    case 'flashcards':
      return { mode: 'chord-card', ...unrated, show: asks.show ?? 'name' }
    case 'quiz':
    case 'ear': {
      const options = nameOptions(
        chord,
        asks.chords.map((asked) => asked.quality),
        random,
      )
      const heard = asks.drill === 'ear'
      return {
        mode: 'name-chord',
        ...(heard ? unrated : chord),
        options,
        heard,
        arpeggio: heard && asks.arpeggio === true,
      }
    }
  }
}

export const intervalQuestion = (
  interval: ReferenceInterval,
  low: Midi,
  lowNote: SpelledNote,
  way: IntervalWay,
): IntervalQuestion => ({
  interval,
  low,
  high: midi(low + INTERVALS[interval].semitones),
  lowNote,
  highNote: spellAbove(lowNote, INTERVALS[interval]),
  way,
})

function intervalRound(asks: Extract<Asks, { kind: 'intervals' }>, random: () => number): Question {
  const interval = pick(asks.intervals, random)
  const lowNote = asks.roots?.length
    ? pick(asks.roots, random)
    : plainestRootSpelling(pick(PITCH_CLASSES, random), [INTERVALS[interval]])
  const low = keyFrom(asks.drill === 'ear' ? EAR_LOW : MIDDLE_C, pitchClassOf(lowNote))
  const asked = intervalQuestion(
    interval,
    low,
    lowNote,
    asks.drill === 'ear' ? pick(asks.ways, random) : 'up',
  )
  const soundsApart = (other: ReferenceInterval) =>
    other === interval || INTERVALS[other].semitones !== INTERVALS[interval].semitones
  switch (asks.drill) {
    case 'flashcards':
      return { mode: 'interval-card', ...asked, show: asks.show ?? 'name' }
    case 'entry':
      return { mode: 'build-interval', ...asked }
    case 'quiz':
    case 'ear':
      return {
        mode: 'name-interval',
        ...asked,
        heard: asks.drill === 'ear',
        options: earOptions(
          interval,
          asks.intervals.filter(soundsApart),
          EAR_INTERVALS.filter(soundsApart),
          random,
        ),
      }
  }
}

export const buildScale = (
  root: SpelledNote,
  kind: ScaleKind,
  skill: SkillId | undefined,
): Extract<Question, { mode: 'build-scale' }> => ({
  mode: 'build-scale',
  ...(skill ? { skill } : {}),
  root,
  kind,
  notes: spellScale(root, kind),
})

function skillRound(asks: Extract<Asks, { kind: 'skills' }>, index: number, random: () => number) {
  const skill = asks.ordered
    ? itemAt(asks.skills, index % asks.skills.length)
    : pick(asks.skills, random)
  const pc = pick(asks.roots?.length ? asks.roots : PITCH_CLASSES, random)
  const target = skillOf(skill)
  if (target.kind === 'scale')
    return buildScale(scaleRootSpelling(pc, target.scale), target.scale, skill)
  const item = {
    root: qualityRootSpelling(pc, target.quality),
    quality: target.quality,
    inversion: null,
  }
  return { mode: 'build-chord', ...chordQuestion(item, skill) } as const
}

function cadenceRound(asks: Extract<Asks, { kind: 'cadences' }>, random: () => number): Question {
  const key = pick(asks.keys, random)
  const own = asks.cadences.filter((cadence) => cadenceIn(cadence, key))
  const cadence = pick(own, random)
  const voicing = voiceCadence(cadence, key)
  switch (asks.drill) {
    case 'flashcards':
      return { mode: 'cadence-card', key, cadence, voicing, show: asks.show ?? 'name' }
    case 'entry': {
      const { at, inversion } = cadencePlays(cadence, key)
      const played = voicing.chords[at]
      const [numeral] = parseNumerals(played.numeral) ?? []
      if (!numeral) throw new RangeError(`${played.numeral} is not a numeral`)
      const { root, quality } = numeralChord(numeral, key, 'triads')
      if (!isTableQuality(quality))
        throw new RangeError(`${played.numeral} is no chord of the table`)
      return {
        mode: 'build-chord',
        ...chordQuestion({ root, quality, inversion }, undefined),
        cadence: { cadence, key, at, voicing },
      }
    }
    case 'quiz':
    case 'ear':
      return {
        mode: 'name-cadence',
        key,
        cadence,
        voicing,
        heard: asks.drill === 'ear',
        options: withOthers(cadence, shuffled(own, random), own),
      }
  }
}

const countOption = (count: number): string =>
  count > 0 ? `${count}♯` : count < 0 ? `${-count}♭` : '0'

const COUNT_OPTIONS = Array.from({ length: 15 }, (_, i) => countOption(i - 7))

export const signatureOption = (key: Key): string => countOption(keySignature(key))

export const nameScale = (
  root: SpelledNote,
  kind: ScaleKind,
  descending: boolean,
  options: readonly ScaleKind[],
): Question => {
  const up = placeScale(root, kind).map((tone) => tone.midi)
  return { mode: 'name-scale', root, keys: descending ? up.toReversed() : up, kind, options }
}

export const keySignatureQuestion = (
  key: Key,
  ask: 'count' | 'name',
  options: readonly string[],
): Question => ({
  mode: 'key-signature',
  key,
  ask,
  answer: ask === 'count' ? signatureOption(key) : keyParam(key),
  options,
})

export const keyDegrees = (key: Key): Question => ({
  mode: 'key-degrees',
  key,
  notes: spellScale(key.tonic, keyScale(key)),
})

const tonicKeys = (key: Key) => numeralKeys(key.minor ? 'i' : 'I', key)

export const chordRole = (key: Key, numeral: string, options: readonly string[]): Question => ({
  mode: 'chord-role',
  key,
  numeral,
  tonicKeys: tonicKeys(key),
  chordKeys: numeralKeys(numeral, key),
  options,
})

export const nameProgression = (key: Key, line: string, options: readonly string[]): Question => ({
  mode: 'name-progression',
  key,
  line,
  tonicKeys: tonicKeys(key),
  chordKeys: line.split(' ').map((numeral) => numeralKeys(numeral, key)),
  options,
})

function termRound(
  terms: readonly string[],
  before: readonly Question[],
  random: () => number,
): Question {
  const sinceAllAsked = before.slice(before.length - (before.length % terms.length))
  const asked = new Set(
    sinceAllAsked.map((question) => (question.mode === 'name-term' ? question.term : null)),
  )
  const term = pick(
    terms.filter((each) => !asked.has(each)),
    random,
  )
  return { mode: 'name-term', term, options: withOthers(term, shuffled(terms, random), terms) }
}

function draw(asks: Asks, { index, random, before = [] }: RoundContext): Question {
  switch (asks.kind) {
    case 'skills':
      return skillRound(asks, index, random)
    case 'chords':
      return chordRound(
        asks,
        asks.ordered ? itemAt(asks.chords, index % asks.chords.length) : pick(asks.chords, random),
        random,
      )
    case 'intervals':
      return intervalRound(asks, random)
    case 'scales': {
      const kind = pick(asks.kinds, random)
      const root = scaleRootSpelling(pick(PITCH_CLASSES, random), kind)
      return nameScale(
        root,
        kind,
        asks.descending,
        earOptions(kind, asks.kinds, EAR_SCALES, random),
      )
    }
    case 'notes':
      return { mode: 'read-note', ...pick(asks.notes, random) }
    case 'signatures': {
      const key = pick(asks.keys, random)
      if (random() < 0.5) {
        const at = COUNT_OPTIONS.indexOf(signatureOption(key))
        const first = Math.min(
          Math.max(0, at - Math.floor(random() * OPTIONS)),
          COUNT_OPTIONS.length - OPTIONS,
        )
        return keySignatureQuestion(key, 'count', COUNT_OPTIONS.slice(first, first + OPTIONS))
      }
      const bySignature = asks.keys.toSorted((a, b) => keySignature(a) - keySignature(b))
      const others = shuffled(asks.keys, random).filter(
        (other) => keySignature(other) !== keySignature(key),
      )
      return keySignatureQuestion(
        key,
        'name',
        withOthers(keyParam(key), others.map(keyParam), bySignature.map(keyParam)),
      )
    }
    case 'degrees':
      return keyDegrees(pick(asks.keys, random))
    case 'roles': {
      const key = pick(asks.keys, random)
      const numeral = pick(asks.numerals, random)
      return chordRole(
        key,
        numeral,
        withOthers(numeral, shuffled(asks.numerals, random), asks.numerals),
      )
    }
    case 'progressions': {
      const key = pick(asks.keys, random)
      const line = pick(asks.lines, random)
      return nameProgression(key, line, withOthers(line, shuffled(asks.lines, random), asks.lines))
    }
    case 'cadences':
      return cadenceRound(asks, random)
    case 'terms':
      return termRound(asks.terms, before, random)
  }
}

function sameQuestion(a: Question, b: Question | undefined): boolean {
  if (!b) return false
  switch (a.mode) {
    case 'read-note':
      return b.mode === a.mode && a.key === b.key
    case 'name-interval':
    case 'build-interval':
    case 'interval-card':
      return b.mode === a.mode && a.interval === b.interval && a.low === b.low
    case 'key-signature':
    case 'key-degrees':
      return b.mode === a.mode && sameKey(a.key, b.key)
    case 'chord-role':
      return b.mode === a.mode && sameKey(a.key, b.key) && a.numeral === b.numeral
    case 'name-progression':
      return b.mode === a.mode && sameKey(a.key, b.key) && a.line === b.line
    case 'name-cadence':
    case 'cadence-card':
      return b.mode === a.mode && sameKey(a.key, b.key) && a.cadence === b.cadence
    case 'build-scale':
    case 'name-scale':
      return b.mode === a.mode && a.kind === b.kind && sameNote(a.root, b.root)
    case 'build-chord':
    case 'name-chord':
    case 'chord-card':
      return b.mode === a.mode && a.quality === b.quality && sameNote(a.root, b.root)
    case 'name-term':
      return b.mode === a.mode && a.term === b.term
  }
}

interface RoundContext {
  readonly index: number
  readonly random: () => number
  readonly before?: readonly Question[]
}

export function drawRound(asks: Asks, context: RoundContext): Question {
  const previous = context.before?.at(-1)
  let question = draw(asks, context)
  for (let draws = 1; draws < DRAWS && sameQuestion(question, previous); draws++) {
    question = draw(asks, context)
  }
  return question
}
