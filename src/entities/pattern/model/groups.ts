import { shelfCollections } from '@/entities/book/@x/pattern'
import { contentOfKind, perContentRevision } from '@/shared/api/content'
import { inContentOrder } from '@/shared/lib'
import { parsePattern, type PatternEntry } from './pattern-schema'
import type { PatternId, PatternRole } from './types'

const builtIn = perContentRevision(() => {
  const entries = inContentOrder(contentOfKind('pattern', parsePattern))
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

export const patternShelves = () =>
  shelfCollections().map((shelf) => ({
    id: shelf.id,
    name: shelf.name,
    patterns: patternsIn(shelf.id),
  }))

export function firstPattern(): PatternId {
  const first = patternEntries()[0]
  if (!first) throw new Error('firstPattern: no pattern')
  return first.id
}

export function defaultPattern(role: PatternRole): PatternId {
  const chosen = patternEntries().find((pattern) => pattern.defaultFor === role)
  if (!chosen) throw new Error(`defaultPattern: no pattern is the default for ${role}`)
  return chosen.id
}
