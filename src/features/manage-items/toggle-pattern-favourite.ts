import type { PatternRef, PatternsStore } from '@/entities/pattern'
import { toggled } from '@/shared/lib'

export function togglePatternFavourite(store: PatternsStore, ref: PatternRef): void {
  store.setState((state) => ({ favourites: toggled(state.favourites, ref) }))
}
