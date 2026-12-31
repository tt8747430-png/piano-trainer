import {
  useProgressStoreApi,
  type QuizAnswer,
  type RunKey,
  type FinishedRun,
  withAnswer,
  type ProgressStore,
} from '@/entities/progress'
import { recordDay } from './record-day'
import { recordRun } from './record-run'
import { usePracticeClock } from './record-time'

function recordAnswer(store: ProgressStore, answer: QuizAnswer, now: Date): void {
  store.setState((state) => withAnswer(state, answer, now.toISOString()))
}

export function useAnswerRecord() {
  const store = useProgressStoreApi()
  const practiceClock = usePracticeClock(false)
  return {
    answered(answer: QuizAnswer | null, at: Date) {
      recordDay(store, at)
      practiceClock.touch()
      if (answer) recordAnswer(store, answer, at)
    },
    ran(key: RunKey, run: FinishedRun, at: Date) {
      recordRun(store, key, run, at)
    },
  }
}
