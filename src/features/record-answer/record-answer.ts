import { withAnswer, type ProgressStore, type QuizAnswer } from '@/entities/progress'

export function recordAnswer(store: ProgressStore, answer: QuizAnswer, now: Date): void {
  store.setState((state) => withAnswer(state, answer, now.toISOString()))
}
