import type { ViewsState } from './store'
import type { RememberedView } from './view'

export const selectView = (state: ViewsState, path: string): RememberedView | undefined =>
  state.views[path]

export const selectHiddenPanels = (state: ViewsState): readonly string[] => state.hiddenPanels

export const selectPanelWindow = (state: ViewsState) => state.panelWindow

export const selectPropertiesPlace = (state: ViewsState) => state.propertiesPlace

export const selectRecentSearches = (state: ViewsState): readonly string[] => state.searchRecent
