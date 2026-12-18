import type { StoreApi } from 'zustand/vanilla'
import type { LocalText } from '@/shared/i18n'
import { createSavedStore, isRecord, savedObject, type SavingOptions } from '@/shared/lib'
import { isLeftFigureId, isRightFigureId } from '../figure-book'
import { isPatternId } from '../groups'
import type { LeftFigureId, PatternId, RightFigureId } from '../types'
import { isPersonalPatternId, keptText, personalNumber, type PersonalPatternId } from './ids'
import { PERSONAL_PATTERNS_STEPS } from './steps'

export const PATTERNS_STORAGE_KEY = 'pt-patterns'
export const PATTERNS_VERSION = 2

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
  readonly nextPattern: number
}

export type PersonalPatternsStore = StoreApi<PersonalPatternsState>

const INITIAL: PersonalPatternsState = { favourites: [], hidden: [], patterns: [], nextPattern: 1 }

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
  const kept = keptText(name)
  return isPersonalPatternId(id) && kept && isRightFigureId(rh) && isLeftFigureId(lh)
    ? { id, name: kept, rh, lh }
    : null
}

const listOf = <T>(saved: unknown, keeps: (value: unknown) => value is T): T[] =>
  Array.isArray(saved) ? [...new Set(saved.filter(keeps))] : []

function sanitize(persisted: unknown): PersonalPatternsState {
  const saved = savedObject<PersonalPatternsState>(persisted)
  const seen = new Set<string>()
  const patterns = (Array.isArray(saved.patterns) ? saved.patterns : []).flatMap((value) => {
    const pattern = personalPattern(value)
    if (!pattern || seen.has(pattern.id)) return []
    seen.add(pattern.id)
    return [pattern]
  })
  const isThere = (value: unknown): value is string =>
    isPatternId(value) || (typeof value === 'string' && seen.has(value))
  const past = Math.max(0, ...patterns.map((pattern) => personalNumber(pattern.id))) + 1
  const next =
    typeof saved.nextPattern === 'number' && Number.isSafeInteger(saved.nextPattern)
      ? saved.nextPattern
      : 1
  return {
    favourites: listOf(saved.favourites, isThere),
    hidden: listOf(saved.hidden, isPatternId),
    patterns,
    nextPattern: Math.max(next, past, 1),
  }
}
