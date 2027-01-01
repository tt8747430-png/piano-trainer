import type { LocalText } from '@piano/ui/lib'
import type { StoreApi } from 'zustand/vanilla'
import {
  createSavedStore,
  isRecord,
  listOf,
  savedObject,
  type SavingOptions,
  keptText,
} from '@/shared/lib'
import { isLeftFigureId, isRightFigureId } from '../figure-book'
import { isPatternId } from '../groups'
import type { LeftFigureId, PatternId, RightFigureId } from '../types'
import { isPersonalPatternId, keptName, type PersonalPatternId } from './ids'
import { PERSONAL_PATTERNS_STEPS } from './steps'

export const PATTERNS_STORAGE_KEY = 'pt-patterns'
export const PATTERNS_VERSION = 4

export interface PersonalPattern {
  readonly id: PersonalPatternId
  readonly name: LocalText
  readonly rh: RightFigureId
  readonly lh: LeftFigureId
}

export interface PersonalPatternsState {
  readonly favourites: readonly string[]
  readonly hidden: readonly PatternId[]
  readonly patterns: readonly PersonalPattern[]
}

export type PersonalPatternsStore = StoreApi<PersonalPatternsState>

const INITIAL: PersonalPatternsState = { favourites: [], hidden: [], patterns: [] }

export const createPersonalPatternsStore = (saving: SavingOptions = {}): PersonalPatternsStore =>
  createSavedStore(
    {
      key: PATTERNS_STORAGE_KEY,
      version: PATTERNS_VERSION,
      initial: INITIAL,
      read: sanitize,
      steps: PERSONAL_PATTERNS_STEPS,
    },
    saving,
  )

function personalPattern(saved: unknown): PersonalPattern | null {
  if (!isRecord(saved)) return null
  const { id, name, rh, lh } = saved
  const kept = keptText(name, keptName)
  return isPersonalPatternId(id) && kept && isRightFigureId(rh) && isLeftFigureId(lh)
    ? { id, name: kept, rh, lh }
    : null
}

const eachOnce = <T>(saved: unknown, keeps: (value: unknown) => value is T): T[] => [
  ...new Set(listOf(saved).filter(keeps)),
]

function sanitize(persisted: unknown): PersonalPatternsState {
  const saved = savedObject<PersonalPatternsState>(persisted)
  const seen = new Set<string>()
  const patterns = listOf(saved.patterns).flatMap((value) => {
    const pattern = personalPattern(value)
    if (!pattern || seen.has(pattern.id)) return []
    seen.add(pattern.id)
    return [pattern]
  })
  const isThere = (value: unknown): value is string =>
    isPatternId(value) || (typeof value === 'string' && seen.has(value))
  return {
    favourites: eachOnce(saved.favourites, isThere),
    hidden: eachOnce(saved.hidden, isPatternId),
    patterns,
  }
}
