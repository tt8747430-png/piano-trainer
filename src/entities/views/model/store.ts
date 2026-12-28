import type { StoreApi } from 'zustand/vanilla'
import { createSavedStore, isRecord, savedObject, type SavingOptions } from '@/shared/lib'
import { VIEWS_STEPS } from './steps'
import { latestViews, viewOf, type RememberedView, type Views } from './view'

export const VIEWS_STORAGE_KEY = 'pt-views'
export const VIEWS_VERSION = 5

export interface ViewsState {
  readonly views: Views
  readonly searchRecent: readonly string[]
  readonly panelSizes: Readonly<Record<string, number>>
}

export const MOST_RECENT_SEARCHES = 8

export type ViewsStore = StoreApi<ViewsState>

export const createViewsStore = (saving: SavingOptions = {}): ViewsStore =>
  createSavedStore(
    {
      key: VIEWS_STORAGE_KEY,
      version: VIEWS_VERSION,
      initial: { views: {}, searchRecent: [], panelSizes: {} },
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
  }
}

function sanitize(persisted: unknown): ViewsState {
  const { views: saved, searchRecent, panelSizes } = savedObject<ViewsState>(persisted)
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
  }
}
