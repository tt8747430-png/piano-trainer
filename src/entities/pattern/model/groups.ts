import { PATTERN_SHELVES, PATTERNS } from '../content/patterns'
import type { PatternId } from './types'

export const shelfOf = (group: string) => PATTERN_SHELVES.find((shelf) => shelf.id === group)

export const patternGroups = (): readonly string[] => PATTERN_SHELVES.map((shelf) => shelf.id)

const BUILT_IN_IDS = new Set(PATTERNS.map((pattern) => pattern.id))

export const isPatternId = (value: unknown): value is PatternId =>
  typeof value === 'string' && BUILT_IN_IDS.has(value)

export const patternsIn = (group: string): readonly PatternId[] =>
  PATTERNS.filter((pattern) => pattern.group === group).map((pattern) => pattern.id)
