import { withLearned, type ProgressStore } from '@/entities/progress'
import { type StepId } from '@/entities/step'

export function markLearned(store: ProgressStore, id: StepId, now: Date): void {
  store.setState((state) => withLearned(state, id, now.toISOString()))
}
