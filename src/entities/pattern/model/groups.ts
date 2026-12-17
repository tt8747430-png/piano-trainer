import { shelfCollections } from '@/entities/book/@x/pattern'
import { contentOfKind, perContentRevision } from '@/shared/api/content'
import { inListedOrder } from '@/shared/lib'
import { PATTERN_ORDER } from './pattern-order'
import { parsePattern, type PatternEntry } from './pattern-schema'
import type { PatternId } from './types'

const builtIn = perContentRevision(() => {
  const entries = inListedOrder(contentOfKind('pattern', parsePattern), PATTERN_ORDER)
  return { entries, ids: new Set(entries.map((pattern) => pattern.id)) }
})

export const patternEntries = (): readonly PatternEntry[] => builtIn().entries

export const shelfOf = (group: string) => shelfCollections().find((shelf) => shelf.id === group)

export const patternGroups = (): readonly string[] => shelfCollections().map((shelf) => shelf.id)

export const isPatternId = (value: unknown): value is PatternId =>
  typeof value === 'string' && builtIn().ids.has(value)

export const patternsIn = (group: string): readonly PatternId[] =>
  patternEntries()
    .filter((pattern) => pattern.group === group)
    .map((pattern) => pattern.id)
