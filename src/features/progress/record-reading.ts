import { withSectionRead, type ProgressStore } from '@/entities/progress'
import type { StepId } from '@/entities/step'

export function recordSectionRead(store: ProgressStore, id: StepId, section: number): void {
  store.setState((state) => withSectionRead(state, id, section))
}
