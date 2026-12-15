import { PATTERN_GROUP_ENTRIES } from '../content/patterns'
import { isPatternGroup, type PatternGroup } from './types'
import type { AccompanimentPart } from './parts'

export interface PatternShelf {
  readonly shelf: 'favourites' | 'own' | PatternGroup | 'hidden'
}

export const partOfShelf = (shelf: PatternShelf['shelf']): AccompanimentPart =>
  isPatternGroup(shelf) ? (PATTERN_GROUP_ENTRIES[shelf].book ?? 'styles') : 'yours'
