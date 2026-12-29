import type { ViewsState } from './store'
import type { RememberedView } from './view'

export const selectView = (state: ViewsState, path: string): RememberedView | undefined =>
  state.views[path]

export const selectHiddenPanels = (state: ViewsState): readonly string[] => state.hiddenPanels

const NO_TABS: readonly string[] = []

export const selectLayoutTabs = (state: ViewsState, song: string): readonly string[] =>
  state.layoutTabs[song] ?? NO_TABS

export const selectPanelWindows = (state: ViewsState) => state.panelWindows

export const selectPropertiesPlace = (state: ViewsState) => state.propertiesPlace

export const selectRecentSearches = (state: ViewsState): readonly string[] => state.searchRecent
