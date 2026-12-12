import { EMPTY_PROGRESS, type ProgressStore } from '@/entities/progress'

export function resetProgress(store: ProgressStore): void {
  store.setState(EMPTY_PROGRESS, true)
}
