import { ANSWERS_KEPT_PER_RUN, keptAnswers } from './answers'
import { CHORD_HOLDS, keptHolds, keptLessons, type ChordLessonKey, type LessonKey } from './lessons'
import { latestEvidence, stepCompletedBy } from './mastery'
import { selectAnswers, selectIsLearned } from './selectors'
import {
  HISTORY_KEPT,
  type PlayedResult,
  type PlayedRun,
  type PracticeRun,
  type ProgressState,
  type QuizAnswer,
  type RunKey,
  type FinishedRun,
} from './types'
import type { StepId } from '@/entities/step/@x/progress'

export const withTempo = (state: ProgressState, key: string, tempo: number): ProgressState =>
  state.tempos[key] === tempo ? state : { ...state, tempos: { ...state.tempos, [key]: tempo } }

export const withLearned = (state: ProgressState, id: StepId, at: string): ProgressState =>
  selectIsLearned(id)(state) ? state : { ...state, learned: { ...state.learned, [id]: at } }

export function withAnswer(state: ProgressState, answer: QuizAnswer, at: string): ProgressState {
  const evidence = [...selectAnswers(answer.skill)(state), { correct: answer.correct, at }]
  const answered: ProgressState = {
    ...state,
    answers: { ...state.answers, [answer.skill]: latestEvidence(evidence) },
  }
  const completed = stepCompletedBy(state, answered, answer.skill)
  return completed ? withLearned(answered, completed, at) : answered
}

export function withRun(
  state: ProgressState,
  key: RunKey,
  run: FinishedRun,
  at: Date,
): ProgressState {
  const before = state.trainers[key]
  const when = at.toISOString()
  const kept: PracticeRun = {
    kind: 'quiz',
    id: `${key}@${when}`,
    key,
    accuracy: run.accuracy,
    answered: run.answered,
    streak: run.streak,
    averageMs: run.averageMs,
    ...(run.answers?.length ? { answers: run.answers.slice(-ANSWERS_KEPT_PER_RUN) } : {}),
    at: when,
  }
  return {
    ...state,
    history: keptAnswers([kept, ...state.history].slice(0, HISTORY_KEPT)),
    trainers: {
      ...state.trainers,
      [key]: {
        runs: (before?.runs ?? 0) + 1,
        last: run.accuracy,
        best: Math.max(before?.best ?? 0, run.whole ? run.accuracy : 0),
        bestStreak: Math.max(before?.bestStreak ?? 0, run.streak),
        fastestClean: before?.fastestClean ?? 0,
      },
    },
  }
}

const cleanTempo = ({ tempo, accuracy, steps, unplayed }: PlayedResult): number =>
  accuracy === 100 && !unplayed?.length && steps.every((step) => step === 'clean') ? tempo : 0

export function withPlayedRun(
  state: ProgressState,
  key: RunKey,
  run: PlayedResult,
  at: Date,
): ProgressState {
  const before = state.trainers[key]
  const when = at.toISOString()
  const kept: PlayedRun = { kind: 'played', id: `${key}@${when}`, key, ...run, at: when }
  return {
    ...state,
    history: [kept, ...state.history].slice(0, HISTORY_KEPT),
    trainers: {
      ...state.trainers,
      [key]: {
        runs: (before?.runs ?? 0) + 1,
        last: run.accuracy,
        best: Math.max(before?.best ?? 0, run.unplayed?.length ? 0 : run.accuracy),
        bestStreak: before?.bestStreak ?? 0,
        fastestClean: Math.max(before?.fastestClean ?? 0, cleanTempo(run)),
      },
    },
  }
}

export function withSectionRead(state: ProgressState, id: StepId, section: number): ProgressState {
  const before = state.read[id] ?? []
  if (before.includes(section)) return state
  return {
    ...state,
    read: { ...state.read, [id]: [...before, section].sort((a, b) => a - b) },
  }
}

export const withLesson = (state: ProgressState, key: LessonKey, at: string): ProgressState =>
  state.lessons[key] !== undefined
    ? state
    : { ...state, lessons: keptLessons({ ...state.lessons, [key]: at }) }

export function withHold(state: ProgressState, key: ChordLessonKey, at: string): ProgressState {
  if (state.lessons[key] !== undefined) return state
  const { [key]: before = 0, ...others } = state.holds
  const held = before + 1
  return held >= CHORD_HOLDS
    ? { ...withLesson(state, key, at), holds: others }
    : { ...state, holds: keptHolds({ ...others, [key]: held }) }
}

export function withoutSteps(state: ProgressState, ids: readonly StepId[]): ProgressState {
  if (!ids.some((id) => state.learned[id] !== undefined || state.read[id] !== undefined))
    return state
  const learned = { ...state.learned }
  const read = { ...state.read }
  for (const id of ids) {
    delete learned[id]
    delete read[id]
  }
  return { ...state, learned, read }
}
