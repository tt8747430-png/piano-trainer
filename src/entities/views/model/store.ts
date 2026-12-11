import type { StoreApi } from 'zustand/vanilla'
import { createSavedStore, isRecord, savedObject, type SavingOptions } from '@/shared/lib'
import { latestViews, viewOf, type RememberedView, type Views } from './view'

export const VIEWS_STORAGE_KEY = 'pt-views'
export const VIEWS_VERSION = 2

export interface ViewsState {
  readonly views: Views
  readonly searchRecent: readonly string[]
}

export const MOST_RECENT_SEARCHES = 8

export type ViewsStore = StoreApi<ViewsState>

export const createViewsStore = (saving: SavingOptions = {}): ViewsStore =>
  createSavedStore(
    {
      key: VIEWS_STORAGE_KEY,
      version: VIEWS_VERSION,
      initial: { views: {}, searchRecent: [] },
      read: sanitize,
    },
    saving,
  )

function sanitize(persisted: unknown): ViewsState {
  const { views: saved, searchRecent } = savedObject<ViewsState>(persisted)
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
  }
}
