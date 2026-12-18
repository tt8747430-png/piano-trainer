import type { LocalText } from '@/shared/i18n'
import { perContentRevision } from '@/shared/api/content'
import type { Pattern } from '@/shared/lib/arrangement'
import { catalogPatterns, requirePattern } from './patterns'
import { patternEntries } from './groups'
import type { PatternId } from './types'

interface MethodEntry {
  readonly pattern: PatternId
  readonly label: LocalText
}

export const patternMethods = perContentRevision(
  (): ReadonlyMap<string, MethodEntry> =>
    new Map(
      patternEntries().flatMap(({ id, method }) =>
        method ? [[method.code, { pattern: id, label: method.label }] as const] : [],
      ),
    ),
)

export const methodPatterns = perContentRevision(
  (): ReadonlyMap<string, Pattern> =>
    new Map(
      [...patternMethods()].map(([code, { pattern }]) => [
        code,
        requirePattern(catalogPatterns, pattern).pattern,
      ]),
    ),
)
