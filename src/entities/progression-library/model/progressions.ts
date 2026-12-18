import type { Locale, LocalText } from '@/shared/i18n'
import {
  composeSources,
  createRepositoryContext,
  unchanging,
  type ItemRepository,
  type ItemSource,
} from '@/shared/lib'
import type { ChurchMode } from '@/shared/lib/music'
import { catalogProgressionItems } from './selectors'
import type { Progression } from './types'

export interface ProgressionChange {
  readonly name: LocalText
  readonly line: string
  readonly minor: boolean
  readonly mode?: ChurchMode
}

export interface ProgressionDraft {
  readonly name: string
  readonly line: string
  readonly minor: boolean
  readonly mode?: ChurchMode
}

export interface ProgressionEditing {
  readonly rename: (id: string, name: string, locale: Locale) => boolean
  readonly save: (id: string, change: ProgressionChange) => boolean
  readonly remove: (id: string) => (() => void) | null
}

export interface ProgressionMaking {
  readonly create: (draft: ProgressionDraft) => string | null
}

export type ProgressionSource = ItemSource<Progression, ProgressionEditing, ProgressionMaking>
export type Progressions = ItemRepository<Progression, ProgressionEditing, ProgressionMaking>

export const catalogProgressionSource: ProgressionSource = {
  items: catalogProgressionItems,
  subscribe: unchanging,
}

export const composeProgressions = (sources: readonly ProgressionSource[]): Progressions =>
  composeSources(sources)

export const catalogProgressions: Progressions = composeProgressions([catalogProgressionSource])

export function requireProgression(progressions: Progressions, id: string): Progression {
  const progression = progressions.item(id)
  if (!progression) throw new RangeError(`Progression ${id} is not in the library`)
  return progression
}

const context = createRepositoryContext<Progression, ProgressionEditing, ProgressionMaking>(
  'Progressions',
)

export const ProgressionsProvider = context.Provider
export const useProgressionsRepository = context.useRepository
export const useProgressions = context.useItems
export const useEditableProgressions = context.useEditableItems
export const useProgression = context.useItem
export const useProgressionEditing = context.useEditing
export const useProgressionMaking = context.useMaking
