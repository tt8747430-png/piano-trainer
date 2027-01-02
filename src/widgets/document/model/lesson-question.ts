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
  PIANO,
  pitchClassOf,
  type Midi,
  type PitchClass,
  type SpelledNote,
} from '@piano/music'
import { chordSounds, notesInTurn, type NoteSound } from '@/shared/lib/schedule'
import { placeExample } from './chord-example'

export interface QuestionAnswer extends ShownKeys {
  readonly inOrder: boolean
  readonly opensAt: Midi
  readonly bass?: PitchClass
}

const LOWEST_NEAR = MIDDLE_C - 12
const HIGHEST_NEAR = MIDDLE_C + 24

type Order = 'rising' | 'falling' | null

function nextKey(last: number, pc: number, order: Order): number {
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

function walked(from: number, asked: readonly PitchClass[], order: Order): readonly number[] {
  const keys = [from]
  for (const pc of asked.slice(1)) keys.push(nextKey(keys[keys.length - 1] ?? from, pc, order))
  return keys
}

function writtenStart(
  rows: readonly WrittenRow[],
  asked: readonly PitchClass[],
  order: Order,
): number {
  const home = MIDDLE_C + (asked[0] ?? 0)
  const written = new Set<number>(rows.flat())
  const starts = rows.flatMap((row) =>
    row.flatMap((key, i) => {
      if (pitchClass(key) !== asked[0]) return []
      const answer = walked(key, asked, order)
      const together = answer.every((each, k) => row[i + k] === each)
      return [{ key, fit: together ? 2 : answer.every((each) => written.has(each)) ? 1 : 0 }]
    }),
  )
  const [best] = starts.toSorted(
    (x, y) => y.fit - x.fit || Math.abs(x.key - home) - Math.abs(y.key - home),
  )
  return best?.key ?? home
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
  const places = walked(writtenStart(rows, asked, order), asked, order)
  const marks = new Map<Midi, KeyMark>(
    notes.map(({ spelled }, k) => [midi(places[k] ?? MIDDLE_C), { tone: 'scale', note: spelled }]),
  )
  const keys = [...marks.keys()]
  const opensAt = midi(Math.floor(Math.min(...keys) / 12) * 12)
  return { keys, marks, inOrder: order !== null, opensAt }
}

function asAsked(
  answer: Extract<LessonAnswer, { readonly notes: readonly string[] }>,
  keys: readonly Midi[],
): readonly Midi[] {
  const upwards = lowFirst(keys)
  if (answer.rising) return upwards
  if (answer.falling) return upwards.toReversed()
  const asked = answer.notes.map((name) => {
    const spelled = parseNoteName(name)
    return spelled && pitchClassOf(spelled)
  })
  const turn = (key: Midi) => asked.indexOf(pitchClass(key))
  return upwards.toSorted((a, b) => turn(a) - turn(b))
}

export const answerSounds = (answer: LessonAnswer, keys: readonly Midi[]): NoteSound[] =>
  'chord' in answer ? chordSounds(keys, { arpeggio: false }) : notesInTurn(asAsked(answer, keys))

export const questionId = (section: number, block: number): string => `${section}.${block}`

export function questionAnswers(lesson: Lesson): ReadonlyMap<string, QuestionAnswer> {
  const answers = new Map<string, QuestionAnswer>()
  const rows: WrittenRow[] = []
  for (const [s, { blocks }] of lesson.sections.entries())
    for (const [b, block] of blocks.entries()) {
      rows.push(...rowsOf(block))
      if (block.kind === 'question')
        answers.set(questionId(s, b), questionAnswer(block.answer, rows))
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

export const waitsForKeys = ({ stage }: QuestionState): boolean =>
  stage === 'choosing' || stage === 'wrong'

type QuestionEvent =
  | { readonly type: 'toggle'; readonly key: Midi; readonly answer: QuestionAnswer }
  | { readonly type: 'reveal' }
  | { readonly type: 'retry' }

function corrected(chosen: readonly Midi[], key: Midi, answer: QuestionAnswer): readonly Midi[] {
  const { wrong } = checkedOf(chosen, answer)
  if (wrong.has(key)) return toggled(chosen, key)
  const kept = [...new Set([...chosen.filter((each) => !wrong.has(each)), key])]
  const bass = wrongBass(chosen, answer)
  return wrongBass(kept, answer) === undefined ? kept : kept.filter((each) => each !== bass)
}

export function questionReducer(state: QuestionState, event: QuestionEvent): QuestionState {
  switch (event.type) {
    case 'toggle': {
      if (!waitsForKeys(state)) return state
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

export function whyWrong(
  { chosen }: QuestionState,
  answer: QuestionAnswer,
): { readonly played: readonly Midi[] } | { readonly lowest: SpelledNote } | null {
  const asked = pitchClasses(answer.keys)
  const played = [...checkedOf(chosen, answer).wrong].filter((key) => !asked.has(pitchClass(key)))
  if (played.length > 0) return { played: lowFirst(played) }
  if (wrongBass(chosen, answer) === undefined) return null
  const bass = [...answer.marks].find(([key]) => pitchClass(key) === answer.bass)?.[1].note
  return bass ? { lowest: bass } : null
}

const greenWhenRight = (marks: ReadonlyMap<Midi, KeyMark>): ReadonlyMap<Midi, KeyMark> =>
  new Map(
    [...marks].map(([key, mark]) => [
      key,
      mark.tone === 'scale' ? { ...mark, tone: 'right' } : mark,
    ]),
  )

const ROOM = 16

export function questionRoom(
  { keys, opensAt }: QuestionAnswer,
  played: readonly Midi[],
): readonly Midi[] {
  const home = [opensAt, midi(opensAt + ROOM), ...keys]
  const from = Math.min(...home)
  const to = Math.max(...home)
  if (played.every((key) => key >= from && key <= to)) return home
  return [...played, midi(Math.min(Math.min(...played) + ROOM, PIANO.to))]
}

export function questionKeys(state: QuestionState, answer: QuestionAnswer): QuestionKeys {
  switch (state.stage) {
    case 'choosing':
      return { keys: state.chosen, marks: new Map(), selected: new Set(state.chosen) }
    case 'right':
    case 'wrong': {
      const { marks: checked, wrong } = checkedOf(state.chosen, answer)
      const marks = greenWhenRight(checked)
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

const openIn = (lesson: Lesson, section: number, answered: ReadonlySet<string>): number =>
  (lesson.sections[section]?.blocks ?? []).filter(
    (block, b) => block.kind === 'question' && !answered.has(questionId(section, b)),
  ).length

export const sectionAnswered = (
  lesson: Lesson,
  section: number,
  answered: ReadonlySet<string>,
): boolean => openIn(lesson, section, answered) === 0

export function openQuestions(
  lesson: Lesson,
  read: readonly number[],
  answered: ReadonlySet<string>,
): { readonly count: number; readonly section: number } | null {
  const open = lesson.sections.flatMap((_, section) => {
    const count = read.includes(section) ? 0 : openIn(lesson, section, answered)
    return count > 0 ? [{ count, section }] : []
  })
  const [first] = open
  if (!first) return null
  return { count: open.reduce((sum, { count }) => sum + count, 0), section: first.section }
}
