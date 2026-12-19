import { missedAnswers, type PracticeRun, type RunKey, type SavedAnswer } from '@/entities/progress'
import { midi, pitchClass, plainSpelling, type Midi, type SpelledNote } from '@/shared/lib/music'
import { spelledTargets } from './round-keys'
import type { Question } from './round-machine'
import { questionOf, savedOf } from './saved-question'

export interface AnsweredQuestion {
  readonly question: Question
  readonly correct: boolean
  readonly ms: number
  readonly given?: string | readonly Midi[]
}

export function answeredOf(saved: SavedAnswer): AnsweredQuestion | null {
  const question = questionOf(saved.asked)
  if (!question) return null
  const { correct, ms, given } = saved
  return {
    question,
    correct,
    ms,
    ...(given === undefined ? {} : { given: typeof given === 'string' ? given : given.map(midi) }),
  }
}

function sameQuestion(asked: string): string {
  const question = questionOf(asked)
  if (!question) return asked
  return 'options' in question ? savedOf({ ...question, options: [] }) : asked
}

export const mistakesOf = (runs: readonly PracticeRun[], key: RunKey): Question[] =>
  missedAnswers(runs, key, sameQuestion).flatMap((saved) => questionOf(saved.asked) ?? [])

export function givenNotes(question: Question, keys: readonly Midi[]): SpelledNote[] {
  const byClass = new Map(
    spelledTargets(question).map((note) => [pitchClass(note.midi), note.note]),
  )
  return keys.map((key) => byClass.get(pitchClass(key)) ?? plainSpelling(pitchClass(key), true))
}
