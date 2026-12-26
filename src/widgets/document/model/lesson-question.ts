import type { Lesson, LessonAnswer } from '@/entities/lesson'

import { checkedKeys } from '@/features/trainer'
import { toggled } from '@/shared/lib'
import {
  MIDDLE_C,
  midi,
  parseChordSymbol,
  parseNoteName,
  pitchClass,
  pitchClassOf,
  type Midi,
  type PitchClass,
} from '@/shared/lib/music'
import { chordSounds, type NoteSound } from '@/shared/lib/schedule'
import type { KeyMark, ShownKeys } from '@/shared/ui'
import { placeExample } from './chord-example'

export interface QuestionAnswer extends ShownKeys {
  readonly inOrder: boolean
  readonly bass?: PitchClass
}

const LOWEST_NEAR = MIDDLE_C - 12
const HIGHEST_NEAR = MIDDLE_C + 24

function nextKey(last: number, pc: number, order: 'rising' | 'falling' | null): number {
  const up = last + ((((pc - last) % 12) + 12) % 12 || 12)
  const down = up - 12
  if (order === 'rising') return up
  if (order === 'falling') return down
  const [near, far] = up - last <= last - down ? [up, down] : [down, up]
  return near >= LOWEST_NEAR && near <= HIGHEST_NEAR ? near : far
}

export function questionAnswer(answer: LessonAnswer): QuestionAnswer {
  if ('chord' in answer) {
    const { bass } = parseChordSymbol(answer.chord)
    const placed = { ...placeExample(answer.chord), inOrder: false }
    return bass ? { ...placed, bass: pitchClassOf(bass) } : placed
  }
  const order = answer.rising ? 'rising' : answer.falling ? 'falling' : null
  const marks = new Map<Midi, KeyMark>()
  let last: number | null = null
  for (const name of answer.notes) {
    const spelled = parseNoteName(name)
    if (!spelled) throw new RangeError(`A question answers with "${name}", which is not a note`)
    const pc = pitchClassOf(spelled)
    const key: number = last === null ? MIDDLE_C + pc : nextKey(last, pc, order)
    marks.set(midi(key), { tone: 'scale', label: spelled })
    last = key
  }
  return { keys: [...marks.keys()], marks, inOrder: order !== null }
}

export const answerSounds = (answer: LessonAnswer, keys: readonly Midi[]): NoteSound[] =>
  chordSounds(keys, { arpeggio: 'notes' in answer })

export const questionAnswers = (lesson: Lesson): ReadonlyMap<string, QuestionAnswer> =>
  new Map(
    lesson.sections.flatMap((section, s) =>
      section.blocks.flatMap((block, b) =>
        block.kind === 'question' ? [[`${s}.${b}`, questionAnswer(block.answer)] as const] : [],
      ),
    ),
  )

const pitchClasses = (keys: readonly Midi[]) => new Set(keys.map((key) => pitchClass(key)))

const lowFirst = (keys: readonly Midi[]) => keys.toSorted((a, b) => a - b)

function wrongBass(chosen: readonly Midi[], answer: QuestionAnswer): Midi | undefined {
  const [lowest] = lowFirst(chosen)
  return answer.bass !== undefined && lowest !== undefined && pitchClass(lowest) !== answer.bass
    ? lowest
    : undefined
}

function isRight(chosen: readonly Midi[], answer: QuestionAnswer): boolean {
  if (answer.inOrder) {
    const played = lowFirst(chosen)
    const wanted = lowFirst(answer.keys)
    const [first] = played
    const [from] = wanted
    return (
      first !== undefined &&
      from !== undefined &&
      played.length === wanted.length &&
      pitchClass(first) === pitchClass(from) &&
      played.every((key, i) => key - first === (wanted[i] ?? NaN) - from)
    )
  }
  const played = pitchClasses(chosen)
  const wanted = pitchClasses(answer.keys)
  return (
    played.size === wanted.size &&
    [...wanted].every((pc) => played.has(pc)) &&
    wrongBass(chosen, answer) === undefined
  )
}

export function chosenOf(
  chosen: readonly Midi[],
  answer: QuestionAnswer,
): { readonly chosen: number; readonly total: number } {
  return answer.inOrder
    ? { chosen: chosen.length, total: answer.keys.length }
    : { chosen: pitchClasses(chosen).size, total: pitchClasses(answer.keys).size }
}

export interface QuestionState {
  readonly chosen: readonly Midi[]
  readonly stage: 'choosing' | 'right' | 'wrong' | 'answer'
}

export const FRESH_QUESTION: QuestionState = { chosen: [], stage: 'choosing' }

type QuestionEvent =
  | { readonly type: 'toggle'; readonly key: Midi; readonly answer: QuestionAnswer }
  | { readonly type: 'reveal' }
  | { readonly type: 'retry' }

function corrected(chosen: readonly Midi[], key: Midi, answer: QuestionAnswer): readonly Midi[] {
  const { wrong } = checkedOf(chosen, answer)
  if (wrong.has(key)) return toggled(chosen, key)
  return [...new Set([...chosen.filter((each) => !wrong.has(each)), key])]
}

export function questionReducer(state: QuestionState, event: QuestionEvent): QuestionState {
  switch (event.type) {
    case 'toggle': {
      if (state.stage === 'answer') return state
      const chosen =
        state.stage === 'choosing'
          ? toggled(state.chosen, event.key)
          : corrected(state.chosen, event.key, event.answer)
      const { chosen: count, total } = chosenOf(chosen, event.answer)
      const stage = count < total ? 'choosing' : isRight(chosen, event.answer) ? 'right' : 'wrong'
      return { chosen, stage }
    }
    case 'reveal':
      return { ...state, stage: 'answer' }
    case 'retry':
      return FRESH_QUESTION
  }
}

interface QuestionKeys {
  readonly keys: readonly Midi[]
  readonly marks: ReadonlyMap<Midi, KeyMark>
  readonly selected?: ReadonlySet<Midi>
  readonly wrong?: ReadonlySet<Midi>
}

function placedKeys(
  chosen: readonly Midi[],
  answer: QuestionAnswer,
): { readonly marks: ReadonlyMap<Midi, KeyMark>; readonly wrong: ReadonlySet<Midi> } {
  const [first] = lowFirst(chosen)
  const [from] = lowFirst(answer.keys)
  const octaves = first === undefined || from === undefined ? 0 : Math.round((first - from) / 12)
  const byKey: ReadonlyMap<number, KeyMark> = answer.marks
  const marks = new Map<Midi, KeyMark>()
  const wrong = new Set<Midi>()
  for (const key of chosen) {
    const mark = byKey.get(key - octaves * 12)
    if (mark) marks.set(key, mark)
    else wrong.add(key)
  }
  return { marks, wrong }
}

const checkedOf = (chosen: readonly Midi[], answer: QuestionAnswer) =>
  answer.inOrder ? placedKeys(chosen, answer) : checkedKeys(chosen, answer)

const ROOM: readonly Midi[] = [midi(MIDDLE_C), midi(MIDDLE_C + 16)]

export const questionRoom = (answer: QuestionAnswer): readonly Midi[] => [...ROOM, ...answer.keys]

export function questionKeys(state: QuestionState, answer: QuestionAnswer): QuestionKeys {
  switch (state.stage) {
    case 'choosing':
      return { keys: state.chosen, marks: new Map(), selected: new Set(state.chosen) }
    case 'right':
    case 'wrong': {
      const { marks, wrong } = checkedOf(state.chosen, answer)
      const bass = wrongBass(state.chosen, answer)
      if (bass === undefined) return { keys: state.chosen, marks, wrong }
      const notBass = new Map(marks)
      notBass.delete(bass)
      return { keys: state.chosen, marks: notBass, wrong: new Set([...wrong, bass]) }
    }
    case 'answer':
      return { keys: answer.keys, marks: answer.marks }
  }
}
