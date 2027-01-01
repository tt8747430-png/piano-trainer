import type { SavedAnswer } from '@/entities/progress'
import type { Midi } from '@piano/music'
import { givenOf, isCard, type Question, type RoundState } from './round-machine'
import { savedOf } from './saved-question'

export interface AnsweredQuestion {
  readonly question: Question
  readonly correct: boolean
  readonly ms: number
  readonly given?: string | readonly Midi[]
}

export interface RunState {
  readonly rounds: number
  readonly answered: readonly AnsweredQuestion[]
  readonly shownAt: number
  readonly streak: number
  readonly bestStreak: number
  readonly over: boolean
  readonly review: boolean
}

export const startRun = (rounds: number, now: number, review = false): RunState => ({
  rounds,
  answered: [],
  shownAt: now,
  streak: 0,
  bestStreak: 0,
  over: false,
  review,
})

export const runShown = (run: RunState, now: number): RunState => ({ ...run, shownAt: now })

export function runAnswered(run: RunState, round: RoundState, now: number): RunState {
  if (!round.result) return run
  const { correct } = round.result
  const given = givenOf(round)
  const answered = [
    ...run.answered,
    {
      question: round.question,
      correct,
      ms: Math.max(0, now - run.shownAt),
      ...(given === undefined ? {} : { given }),
    },
  ]
  const streak = correct ? run.streak + 1 : 0
  return {
    ...run,
    answered,
    streak,
    bestStreak: Math.max(run.bestStreak, streak),
    over: run.rounds > 0 && answered.length >= run.rounds,
  }
}

export const savedAnswers = (run: RunState): SavedAnswer[] =>
  run.answered.map(({ question, correct, ms, given }) => ({
    asked: savedOf(question),
    correct,
    ms: Math.round(ms),
    ...(given === undefined ? {} : { given }),
  }))

const SHORTEST_RUN = 10

export const isWhole = ({ rounds, answered }: RunState): boolean =>
  answered.length >= (rounds || SHORTEST_RUN)

export const stopRun = (run: RunState): RunState => ({ ...run, over: true })

export interface RunSummary {
  readonly answered: number
  readonly accuracy: number
  readonly averageMs: number
  readonly bestStreak: number
  readonly missed: readonly Question[]
  readonly cards: boolean
  readonly review: boolean
}

const shareRight = (right: number, count: number): number => {
  const percent = count === 0 ? 0 : Math.round((100 * right) / count)
  return right < count ? Math.min(99, percent) : percent
}

export function runSummary(run: RunState): RunSummary {
  const count = run.answered.length
  const right = run.answered.filter((round) => round.correct).length
  const time = run.answered.reduce((sum, round) => sum + round.ms, 0)
  return {
    answered: count,
    accuracy: shareRight(right, count),
    averageMs: count === 0 ? 0 : Math.round(time / count),
    bestStreak: run.bestStreak,
    missed: run.answered.filter((round) => !round.correct).map((round) => round.question),
    cards: count > 0 && run.answered.every((round) => isCard(round.question)),
    review: run.review,
  }
}
