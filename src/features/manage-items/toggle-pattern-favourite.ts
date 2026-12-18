import type { PersonalPatternsStore } from '@/entities/pattern'
import { toggled } from '@/shared/lib'

export function togglePatternFavourite(store: PersonalPatternsStore, id: string): void {
  store.setState((state) => ({ favourites: toggled(state.favourites, id) }))
}
