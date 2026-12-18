import type { Locale, LocalText } from '@/shared/i18n'
import {
  composeSources,
  createRepositoryContext,
  unchanging,
  type ItemRepository,
  type ItemSource,
} from '@/shared/lib'
import { catalogPatternItems, type BookPattern } from './book'
import type { LeftFigureId, RightFigureId } from './types'

interface PatternChange {
  readonly name: LocalText
  readonly rh: RightFigureId
  readonly lh: LeftFigureId
}

export interface PatternDraft {
  readonly name: string
  readonly rh: RightFigureId
  readonly lh: LeftFigureId
}

export interface PatternEditing {
  readonly rename: (id: string, name: string, locale: Locale) => boolean
  readonly save: (id: string, change: PatternChange) => boolean
  readonly remove: (id: string) => (() => void) | null
}

export interface PatternMaking {
  readonly create: (draft: PatternDraft) => string | null
}

export type PatternSource = ItemSource<BookPattern, PatternEditing, PatternMaking>
export type Patterns = ItemRepository<BookPattern, PatternEditing, PatternMaking>

export const catalogPatternSource: PatternSource = {
  items: catalogPatternItems,
  subscribe: unchanging,
}

export const composePatterns = (sources: readonly PatternSource[]): Patterns =>
  composeSources(sources)

export const catalogPatterns: Patterns = composePatterns([catalogPatternSource])

export function requirePattern(patterns: Patterns, id: string): BookPattern {
  const pattern = patterns.item(id)
  if (!pattern) throw new RangeError(`Pattern ${id} is not in the book`)
  return pattern
}

const context = createRepositoryContext<BookPattern, PatternEditing, PatternMaking>('Patterns')

export const PatternsProvider = context.Provider
export const usePatternsRepository = context.useRepository
export const usePatterns = context.useItems
export const useEditablePatterns = context.useEditableItems
export const usePattern = context.useItem
export const usePatternEditing = context.useEditing
export const usePatternMaking = context.useMaking
