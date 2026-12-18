import type { PatternId, PersonalPatternsStore } from '@/entities/pattern'
import { toggled } from '@/shared/lib'

export function toggleHidden(store: PersonalPatternsStore, id: PatternId): void {
  store.setState((state) => ({ hidden: toggled(state.hidden, id) }))
}
