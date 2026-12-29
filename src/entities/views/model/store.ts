import type { StoreApi } from 'zustand/vanilla'
import { createSavedStore, isRecord, savedObject, type SavingOptions } from '@/shared/lib'
import { VIEWS_STEPS } from './steps'
import { panelWindowsOf, PROPERTIES_PLACES, type PanelWindow, type PropertiesPlace } from './panels'
import { layoutTabsOf, type LayoutTabs } from './layout-tabs'
import { latestViews, viewOf, type RememberedView, type Views } from './view'

export const VIEWS_STORAGE_KEY = 'pt-views'
export const VIEWS_VERSION = 8

export interface ViewsState {
  readonly views: Views
  readonly searchRecent: readonly string[]
  readonly panelSizes: Readonly<Record<string, number>>
  readonly hiddenPanels: readonly string[]
  readonly panelWindows: Readonly<Record<string, PanelWindow>>
  readonly propertiesPlace: PropertiesPlace
  readonly layoutTabs: LayoutTabs
}

export const MOST_RECENT_SEARCHES = 8

export type ViewsStore = StoreApi<ViewsState>

export const createViewsStore = (saving: SavingOptions = {}): ViewsStore =>
  createSavedStore(
    {
      key: VIEWS_STORAGE_KEY,
      version: VIEWS_VERSION,
      initial: {
        views: {},
        searchRecent: [],
        panelSizes: {},
        hiddenPanels: [],
        panelWindows: {},
        propertiesPlace: 'bottom',
        layoutTabs: {},
      },
      read: sanitize,
      steps: VIEWS_STEPS,
      recover: { discardedBelow: 2, merge: mergeViews },
    },
    saving,
  )

function mergeViews(recovered: ViewsState, current: ViewsState): ViewsState {
  return {
    views: latestViews([
      ...Object.entries(recovered.views).filter(([path]) => !(path in current.views)),
      ...Object.entries(current.views),
    ]),
    searchRecent: [...new Set([...current.searchRecent, ...recovered.searchRecent])].slice(
      0,
      MOST_RECENT_SEARCHES,
    ),
    panelSizes: { ...recovered.panelSizes, ...current.panelSizes },
    hiddenPanels: current.hiddenPanels,
    panelWindows: { ...recovered.panelWindows, ...current.panelWindows },
    propertiesPlace: current.propertiesPlace,
    layoutTabs: layoutTabsOf({ ...recovered.layoutTabs, ...current.layoutTabs }),
  }
}

function sanitize(persisted: unknown): ViewsState {
  const {
    views: saved,
    searchRecent,
    panelSizes,
    hiddenPanels,
    panelWindows,
    propertiesPlace,
    layoutTabs,
  } = savedObject<ViewsState>(persisted)
  return {
    views: latestViews(
      Object.entries(isRecord(saved) ? saved : {}).flatMap(
        ([path, view]): (readonly [string, RememberedView])[] =>
          !path.startsWith('/') || !isRecord(view) ? [] : [[path, viewOf(view)]],
      ),
    ),
    searchRecent: Array.isArray(searchRecent)
      ? searchRecent
          .filter((query): query is string => typeof query === 'string' && query.trim() !== '')
          .slice(0, MOST_RECENT_SEARCHES)
      : [],
    panelSizes: Object.fromEntries(
      Object.entries(isRecord(panelSizes) ? panelSizes : {}).filter(
        (entry): entry is [string, number] => Number.isFinite(entry[1]),
      ),
    ),
    hiddenPanels: Array.isArray(hiddenPanels)
      ? hiddenPanels.filter((panel): panel is string => typeof panel === 'string')
      : [],
    panelWindows: panelWindowsOf(panelWindows),
    propertiesPlace:
      PROPERTIES_PLACES.find((place) => place === propertiesPlace) ?? PROPERTIES_PLACES[0],
    layoutTabs: layoutTabsOf(layoutTabs),
  }
}
