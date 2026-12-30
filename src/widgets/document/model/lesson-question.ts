import type { KeyMark, ShownKeys } from '@piano/ui/music'
import type { Lesson, LessonAnswer, LessonBlock } from '@/entities/lesson'

import { checkedKeys } from '@/features/trainer'
import { toggled } from '@/shared/lib'
import {
  MIDDLE_C,
  midi,
  parseChordSymbol,
  parseNoteInOctave,
  parseNoteName,
  pitchClass,
  pitchClassOf,
  type Midi,
  type PitchClass,
} from '@piano/music'
import { chordSounds, type NoteSound } from '@/shared/lib/schedule'
import { placeExample } from './chord-example'

export interface QuestionAnswer extends ShownKeys {
  readonly inOrder: boolean
  readonly opensAt: Midi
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

type WrittenRow = readonly Midi[]

const rowOf = (text: string): WrittenRow =>
  text
    .split(/\s+/)
    .flatMap((token) => parseNoteInOctave(/^[^/.~]*/.exec(token)?.[0] ?? '')?.midi ?? [])

const rowsOf = (block: LessonBlock): readonly WrittenRow[] =>
  block.kind === 'notes' ? [block.notes, block.bass ?? ''].map(rowOf) : []

function writtenNearest(
  home: number,
  rows: readonly WrittenRow[],
  asked: readonly PitchClass[],
): Midi | undefined {
  const places = rows.flatMap((row) =>
    row.filter((_, i) =>
      asked.every((pc, k) => {
        const key = row[i + k]
        return key !== undefined && pitchClass(key) === pc
      }),
    ),
  )
  return places.toSorted((x, y) => Math.abs(x - home) - Math.abs(y - home))[0]
}

export function questionAnswer(
  answer: LessonAnswer,
  rows: readonly WrittenRow[] = [],
): QuestionAnswer {
  if ('chord' in answer) {
    const { bass } = parseChordSymbol(answer.chord)
    const placed = { ...placeExample(answer.chord), inOrder: false, opensAt: midi(MIDDLE_C) }
    return bass ? { ...placed, bass: pitchClassOf(bass) } : placed
  }
  const order = answer.rising ? 'rising' : answer.falling ? 'falling' : null
  const notes = answer.notes.map((name) => {
    const spelled = parseNoteName(name)
    if (!spelled) throw new RangeError(`A question answers with "${name}", which is not a note`)
    return { spelled, pc: pitchClassOf(spelled) }
  })
  const asked = notes.map(({ pc }) => pc)
  const home = MIDDLE_C + (asked[0] ?? 0)
  const from = writtenNearest(home, rows, asked) ?? writtenNearest(home, rows, asked.slice(0, 1))
  const marks = new Map<Midi, KeyMark>()
  let last: number | null = null
  for (const { spelled, pc } of notes) {
    const key: number = last === null ? (from ?? home) : nextKey(last, pc, order)
    marks.set(midi(key), { tone: 'scale', note: spelled })
    last = key
  }
  const keys = [...marks.keys()]
  const opensAt = midi(Math.floor(Math.min(...keys) / 12) * 12)
  return { keys, marks, inOrder: order !== null, opensAt }
}

export const answerSounds = (answer: LessonAnswer, keys: readonly Midi[]): NoteSound[] =>
  chordSounds(keys, { arpeggio: 'notes' in answer })

export function questionAnswers(lesson: Lesson): ReadonlyMap<string, QuestionAnswer> {
  const answers = new Map<string, QuestionAnswer>()
  const rows: WrittenRow[] = []
  for (const [s, { blocks }] of lesson.sections.entries())
    for (const [b, block] of blocks.entries()) {
      rows.push(...rowsOf(block))
      if (block.kind === 'question') answers.set(`${s}.${b}`, questionAnswer(block.answer, rows))
    }
  return answers
}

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

export const questionRoom = ({ keys, opensAt }: QuestionAnswer): readonly Midi[] => [
  opensAt,
  midi(opensAt + 16),
  ...keys,
]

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
