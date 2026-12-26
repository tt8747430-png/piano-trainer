import {
  useProgressStoreApi,
  type QuizAnswer,
  type RunKey,
  type FinishedRun,
} from '@/entities/progress'
import { recordAnswer } from './record-answer'
import { recordDay } from './record-day'
import { recordRun } from './record-run'
import { usePracticeClock } from './record-time'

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
