import type { QuizAnswer } from '@/entities/progress'
import {
  pitchClass,
  spellChord,
  type ChordQuality,
  type ReferenceInterval,
  type Key,
  type Midi,
  type PitchClass,
  type ScaleKind,
  type SkillId,
  type SpelledNote,
  type Tone,
} from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import type { IntervalWay } from '@/shared/lib/schedule'
import type { Cadence, CadenceVoicing } from './ladders/cadences'
import type { CardSide } from './trainer-view'
import { cardPlayed } from './card-played'

export interface ChordQuestion {
  readonly skill?: SkillId
  readonly root: SpelledNote
  readonly quality: ChordQuality
  readonly symbol: string
  readonly tones: readonly Tone[]
  readonly inversion: number | null
}

interface CadenceQuestion {
  readonly cadence: Cadence
  readonly key: Key
  readonly voicing: CadenceVoicing
}

interface CadenceChord extends CadenceQuestion {
  readonly at: 0 | 1
}

export interface IntervalQuestion {
  readonly interval: ReferenceInterval
  readonly low: Midi
  readonly high: Midi
  readonly lowNote: SpelledNote
  readonly highNote: SpelledNote
  readonly way: IntervalWay
}

export type Question =
  | ({
      readonly mode: 'build-chord'
      readonly cadence?: CadenceChord
    } & ChordQuestion)
  | ({
      readonly mode: 'name-chord'
      readonly options: readonly string[]
      readonly heard: boolean
      readonly arpeggio: boolean
    } & ChordQuestion)
  | ({ readonly mode: 'chord-card'; readonly show: CardSide } & ChordQuestion)
  | {
      readonly mode: 'build-scale'
      readonly skill?: SkillId
      readonly root: SpelledNote
      readonly kind: ScaleKind
      readonly notes: readonly Tone[]
    }
  | ({
      readonly mode: 'name-interval'
      readonly options: readonly ReferenceInterval[]
      readonly heard: boolean
    } & IntervalQuestion)
  | ({ readonly mode: 'build-interval' } & IntervalQuestion)
  | ({ readonly mode: 'interval-card'; readonly show: CardSide } & IntervalQuestion)
  | {
      readonly mode: 'name-scale'
      readonly root: SpelledNote
      readonly keys: readonly Midi[]
      readonly kind: ScaleKind
      readonly options: readonly ScaleKind[]
    }
  | {
      readonly mode: 'read-note'
      readonly key: Midi
      readonly spelled: SpelledNote
      readonly clef: StaffId
    }
  | {
      readonly mode: 'key-signature'
      readonly key: Key
      readonly ask: 'count' | 'name'
      readonly options: readonly string[]
      readonly answer: string
    }
  | {
      readonly mode: 'key-degrees'
      readonly key: Key
      readonly notes: readonly Tone[]
    }
  | {
      readonly mode: 'name-progression'
      readonly key: Key
      readonly line: string
      readonly tonicKeys: readonly Midi[]
      readonly chordKeys: readonly (readonly Midi[])[]
      readonly options: readonly string[]
    }
  | ({
      readonly mode: 'name-cadence'
      readonly heard: boolean
      readonly options: readonly Cadence[]
    } & CadenceQuestion)
  | ({ readonly mode: 'cadence-card'; readonly show: 'name' | 'staff' } & CadenceQuestion)
  | {
      readonly mode: 'chord-role'
      readonly key: Key
      readonly numeral: string
      readonly tonicKeys: readonly Midi[]
      readonly chordKeys: readonly Midi[]
      readonly options: readonly string[]
    }
  | { readonly mode: 'name-term'; readonly term: string; readonly options: readonly string[] }

export type CardQuestion = Extract<
  Question,
  { mode: 'chord-card' | 'interval-card' | 'cadence-card' }
>

export type ChoiceQuestion = Extract<Question, { readonly options: readonly unknown[] }>

export const choosesKeys = (
  question: Question,
): question is Extract<Question, { mode: 'build-chord' | 'build-scale' }> =>
  question.mode === 'build-chord' || question.mode === 'build-scale'

export const pressesKeys = (
  question: Question,
): question is Extract<Question, { mode: 'read-note' | 'key-degrees' | 'build-interval' }> =>
  question.mode === 'read-note' ||
  question.mode === 'key-degrees' ||
  question.mode === 'build-interval'

export const isCard = (question: Question): question is CardQuestion =>
  question.mode === 'chord-card' ||
  question.mode === 'interval-card' ||
  question.mode === 'cadence-card'

export const isChoice = (question: Question): question is ChoiceQuestion => 'options' in question

export function choiceAnswer(question: ChoiceQuestion): string {
  switch (question.mode) {
    case 'name-chord':
      return question.symbol
    case 'name-interval':
      return question.interval
    case 'name-scale':
      return question.kind
    case 'key-signature':
      return question.answer
    case 'chord-role':
      return question.numeral
    case 'name-progression':
      return question.line
    case 'name-cadence':
      return question.cadence
    case 'name-term':
      return question.term
  }
}

type RoundResult =
  | {
      readonly kind: 'keys'
      readonly correct: boolean
      readonly missing: readonly SpelledNote[]
      readonly extra: readonly PitchClass[]
      readonly wrongBass: boolean
    }
  | { readonly kind: 'choice'; readonly correct: boolean; readonly chosen: string }
  | { readonly kind: 'note'; readonly correct: boolean; readonly played: Midi }
  | { readonly kind: 'degrees'; readonly correct: boolean; readonly played: readonly Midi[] }
  | { readonly kind: 'revealed'; readonly correct: boolean; readonly played?: true }
  | { readonly kind: 'shown'; readonly correct: false }

export interface RoundState {
  readonly question: Question
  readonly selected: readonly Midi[]
  readonly result: RoundResult | null
}

export type RoundEvent =
  | { readonly type: 'toggleKey'; readonly midi: Midi }
  | { readonly type: 'pressKey'; readonly midi: Midi }
  | { readonly type: 'playKeys'; readonly keys: readonly Midi[] }
  | { readonly type: 'clear' }
  | { readonly type: 'check' }
  | { readonly type: 'choose'; readonly option: string }
  | { readonly type: 'reveal' }
  | { readonly type: 'timeUp' }

const LAST_KEYS = 16

export const startRound = (question: Question): RoundState => ({
  question,
  selected: [],
  result: null,
})

const tonesOf = (question: Extract<Question, { mode: 'build-chord' | 'build-scale' }>) =>
  question.mode === 'build-scale' ? question.notes : question.tones

export function dominantSeventh(question: Question): Tone | undefined {
  const cadence = question.mode === 'build-chord' ? question.cadence : undefined
  return question.mode === 'build-chord' &&
    cadence?.at === 0 &&
    cadence.voicing.chords[0].numeral === 'V'
    ? spellChord(question.root, 'd7').find(({ role }) => role === '7th')
    : undefined
}

export function checkKeys(
  question: Extract<Question, { mode: 'build-chord' | 'build-scale' }>,
  selected: readonly Midi[],
): Extract<RoundResult, { kind: 'keys' }> {
  const played = new Set(selected.map((key) => pitchClass(key)))
  const target = tonesOf(question)
  const wanted = new Set(target.map((tone) => tone.pitchClass))
  const missing = target.filter((tone) => !played.has(tone.pitchClass)).map((tone) => tone.note)
  const seventh = dominantSeventh(question)?.pitchClass
  const extra = [...played].filter((pc) => !wanted.has(pc) && pc !== seventh).sort((a, b) => a - b)
  const bass =
    question.mode === 'build-chord' && question.inversion !== null
      ? question.tones[question.inversion]
      : undefined
  const lowest = selected.length > 0 ? Math.min(...selected) : null
  const wrongBass = bass !== undefined && lowest !== null && pitchClass(lowest) !== bass.pitchClass
  return {
    kind: 'keys',
    correct: missing.length === 0 && extra.length === 0 && !wrongBass,
    missing,
    extra,
    wrongBass,
  }
}

function pressDegree(state: RoundState, notes: readonly Tone[], key: Midi): RoundState {
  const played = [...state.selected, key]
  const expected = notes[state.selected.length]
  if (!expected || pitchClass(key) !== expected.pitchClass)
    return { ...state, selected: played, result: { kind: 'degrees', correct: false, played } }
  if (played.length < notes.length) return { ...state, selected: played }
  return { ...state, selected: played, result: { kind: 'degrees', correct: true, played } }
}

export function roundReducer(state: RoundState, event: RoundEvent): RoundState {
  const { question } = state
  if (state.result) return state
  switch (event.type) {
    case 'toggleKey':
      if (!choosesKeys(question)) return state
      return {
        ...state,
        selected: state.selected.includes(event.midi)
          ? state.selected.filter((key) => key !== event.midi)
          : [...state.selected, event.midi],
      }
    case 'pressKey':
      if (isCard(question)) {
        const selected = [...state.selected, event.midi].slice(-LAST_KEYS)
        return cardPlayed(question, selected)
          ? { ...state, selected, result: { kind: 'revealed', correct: true, played: true } }
          : { ...state, selected }
      }
      if (question.mode === 'build-interval' && event.midi === question.low) return state
      if (question.mode === 'read-note' || question.mode === 'build-interval') {
        const wanted = question.mode === 'read-note' ? question.key : question.high
        const correct = event.midi === wanted
        return {
          ...state,
          selected: [event.midi],
          result: { kind: 'note', correct, played: event.midi },
        }
      }
      return question.mode === 'key-degrees'
        ? pressDegree(state, question.notes, event.midi)
        : state
    case 'playKeys':
      return choosesKeys(question)
        ? { ...state, selected: event.keys, result: checkKeys(question, event.keys) }
        : state
    case 'clear':
      return choosesKeys(question) && state.selected.length > 0 ? { ...state, selected: [] } : state
    case 'check':
      return choosesKeys(question)
        ? { ...state, result: checkKeys(question, state.selected) }
        : state
    case 'choose':
      return isChoice(question)
        ? {
            ...state,
            result: {
              kind: 'choice',
              correct: event.option === choiceAnswer(question),
              chosen: event.option,
            },
          }
        : state
    case 'reveal':
    case 'timeUp':
      return {
        ...state,
        result: isCard(question)
          ? { kind: 'revealed', correct: event.type === 'reveal' }
          : { kind: 'shown', correct: false },
      }
  }
}

export function givenOf(state: RoundState): string | readonly Midi[] | undefined {
  const { result } = state
  switch (result?.kind) {
    case 'choice':
      return result.chosen
    case 'note':
      return [result.played]
    case 'degrees':
      return result.played
    case 'keys':
      return state.selected
    default:
      return undefined
  }
}

export function answerOf(state: RoundState): QuizAnswer | null {
  const { question, result } = state
  const skill = 'skill' in question ? question.skill : undefined
  return result && skill ? { skill, correct: result.correct } : null
}
