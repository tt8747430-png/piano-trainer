import type { ViewsState } from './store'
import type { RememberedView } from './view'

export const selectView = (state: ViewsState, path: string): RememberedView | undefined =>
  state.views[path]

export const selectRecentSearches = (state: ViewsState): readonly string[] => state.searchRecent
