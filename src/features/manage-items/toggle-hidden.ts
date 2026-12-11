import type { PatternId, PatternsStore } from '@/entities/pattern'
import { toggled } from '@/shared/lib'

export function toggleHidden(store: PatternsStore, id: PatternId): void {
  store.setState((state) => ({ hidden: toggled(state.hidden, id) }))
}
