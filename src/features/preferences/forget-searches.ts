import type { ViewsStore } from '@/entities/views'

export function forgetSearches(store: ViewsStore): void {
  if (store.getState().searchRecent.length > 0) store.setState({ searchRecent: [] })
}
