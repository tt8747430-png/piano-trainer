import type { LocalText } from '@/shared/i18n'
import type { Pattern } from '@/shared/lib/arrangement'
import { PATTERNS } from '../content/patterns'
import { BUILT_IN_PATTERNS } from './book'
import type { PatternId } from './types'

interface MethodEntry {
  readonly pattern: PatternId
  readonly label: LocalText
}

export const METHODS: ReadonlyMap<string, MethodEntry> = new Map(
  PATTERNS.flatMap(({ id, method }) =>
    method ? [[method.code, { pattern: id, label: method.label }] as const] : [],
  ),
)

export const METHOD_PATTERNS: ReadonlyMap<string, Pattern> = new Map(
  [...METHODS].map(([code, { pattern }]) => [code, BUILT_IN_PATTERNS.require(pattern).pattern]),
)
