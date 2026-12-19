import { isCount, isRecord } from '@/shared/lib'
import type { PracticeRun, QuizRun, RunKey, SavedAnswer } from './types'

export const ANSWERS_KEPT_PER_RUN = 200
export const ANSWERS_KEPT = 2000
const ASKED_LENGTH = 1000
const GIVEN_LENGTH = 100
const KEYS_GIVEN = 88

const isKey = (value: unknown): value is number => isCount(value) && value <= 127

function given(value: unknown): SavedAnswer['given'] | null {
  if (typeof value === 'string' && value.length <= GIVEN_LENGTH) return value
  if (Array.isArray(value) && value.length <= KEYS_GIVEN && value.every(isKey)) return value
  return null
}

export function savedAnswer(value: unknown): SavedAnswer | undefined {
  if (!isRecord(value)) return undefined
  const { asked, correct, ms } = value
  if (typeof asked !== 'string' || asked === '' || asked.length > ASKED_LENGTH) return undefined
  if (typeof correct !== 'boolean' || !isCount(ms)) return undefined
  if (value.given === undefined) return { asked, correct, ms }
  const answered = given(value.given)
  return answered === null ? undefined : { asked, correct, ms, given: answered }
}

export function runAnswers(value: unknown): readonly SavedAnswer[] | undefined {
  if (!Array.isArray(value)) return undefined
  const answers = value.flatMap((each) => savedAnswer(each) ?? []).slice(-ANSWERS_KEPT_PER_RUN)
  return answers.length > 0 ? answers : undefined
}

export function keptAnswers(history: readonly PracticeRun[]): PracticeRun[] {
  let left = ANSWERS_KEPT
  return history.map((run) => {
    if (run.kind !== 'quiz' || !run.answers) return run
    if (run.answers.length <= left) {
      left -= run.answers.length
      return run
    }
    left = 0
    const { answers: _dropped, ...kept } = run
    return kept
  })
}

const isQuiz = (run: PracticeRun, key: RunKey | undefined): run is QuizRun =>
  run.kind === 'quiz' && (key === undefined || run.key === key)

export function missedAnswers(
  runs: readonly PracticeRun[],
  key?: RunKey,
  sameAs: (asked: string) => string = (asked) => asked,
): SavedAnswer[] {
  const seen = new Set<string>()
  return runs
    .flatMap((run) => (isQuiz(run, key) ? [run] : []))
    .toSorted((a, b) => b.at.localeCompare(a.at))
    .flatMap((run) => (run.answers ?? []).toReversed())
    .filter((answer) => {
      const same = sameAs(answer.asked)
      if (seen.has(same)) return false
      seen.add(same)
      return !answer.correct
    })
}
