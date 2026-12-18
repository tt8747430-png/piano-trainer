import type { StoreApi } from 'zustand/vanilla'
import { createSavedStore, isRecord, savedObject, type SavingOptions } from '@/shared/lib'
import {
  isOwnPatternId,
  keptName,
  learnerNumber,
  type OwnPattern,
  type OwnPatternId,
  type PatternRef,
} from './own'
import { isPatternId } from './groups'
import { isLeftFigureId, isRightFigureId } from './figure-book'
import type { PatternId } from './types'

export const PATTERNS_STORAGE_KEY = 'pt-patterns'
export const PATTERNS_VERSION = 1

export interface PatternsState {
  readonly favourites: readonly PatternRef[]
  readonly hidden: readonly PatternId[]
  readonly own: readonly OwnPattern[]
  readonly nextOwn: number
}

export type PatternsStore = StoreApi<PatternsState>

const INITIAL: PatternsState = { favourites: [], hidden: [], own: [], nextOwn: 1 }

export const createPatternsStore = (saving: SavingOptions = {}): PatternsStore =>
  createSavedStore(
    { key: PATTERNS_STORAGE_KEY, version: PATTERNS_VERSION, initial: INITIAL, read: sanitize },
    saving,
  )

function ownPattern(saved: unknown): OwnPattern | null {
  if (!isRecord(saved)) return null
  const { id, name, rh, lh } = saved
  const kept = typeof name === 'string' ? keptName(name) : null
  return isOwnPatternId(id) && kept && isRightFigureId(rh) && isLeftFigureId(lh)
    ? { id, name: kept, rh, lh }
    : null
}

const listOf = <T>(saved: unknown, keeps: (value: unknown) => value is T): T[] =>
  Array.isArray(saved) ? [...new Set(saved.filter(keeps))] : []

function sanitize(persisted: unknown): PatternsState {
  const saved = savedObject<PatternsState>(persisted)
  const seen = new Set<OwnPatternId>()
  const own = (Array.isArray(saved.own) ? saved.own : []).flatMap((value) => {
    const pattern = ownPattern(value)
    if (!pattern || seen.has(pattern.id)) return []
    seen.add(pattern.id)
    return [pattern]
  })
  const isThere = (value: unknown): value is PatternRef =>
    isPatternId(value) || (isOwnPatternId(value) && seen.has(value))
  const past = Math.max(0, ...own.map((pattern) => learnerNumber(pattern.id))) + 1
  const next =
    typeof saved.nextOwn === 'number' && Number.isSafeInteger(saved.nextOwn) ? saved.nextOwn : 1
  return {
    favourites: listOf(saved.favourites, isThere),
    hidden: listOf(saved.hidden, isPatternId),
    own,
    nextOwn: Math.max(next, past, 1),
  }
}
