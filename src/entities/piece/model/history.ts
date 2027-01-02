import type { StoreApi } from 'zustand/vanilla'
import { createSavedStore, isRecord, type SavingOptions, countOf } from '@/shared/lib'
import { HISTORY_STEPS } from './steps'
import type { PieceMusic } from './music'
import { musicOfSaved } from './saved-music'
import { savedMusic } from './flows'

export const HISTORY_STORAGE_KEY = 'pt-history'
export const HISTORY_VERSION = 17

const MOMENTS_KEPT = 40
const MOMENT_SPAN_MS = 10 * 60 * 1000

export interface Moment {
  readonly at: number
  readonly music: PieceMusic
  readonly added: number
  readonly removed: number
  readonly bars: readonly number[]
  readonly created?: true
  readonly restored?: number
}

export interface HistoryState {
  readonly moments: Readonly<Record<string, readonly Moment[]>>
}

export type HistoryStore = StoreApi<HistoryState>

const INITIAL: HistoryState = { moments: {} }

export const createHistoryStore = (saving: SavingOptions = {}): HistoryStore =>
  createSavedStore(
    {
      key: HISTORY_STORAGE_KEY,
      version: HISTORY_VERSION,
      initial: INITIAL,
      read: sanitize,
      write: savedHistory,
      steps: HISTORY_STEPS,
    },
    saving,
  )

function momentOf(saved: unknown): Moment | null {
  if (!isRecord(saved) || typeof saved.at !== 'number' || !Number.isFinite(saved.at)) return null
  const music = musicOfSaved(saved.music)
  if (!music) return null
  const bars = Array.isArray(saved.bars)
    ? saved.bars.filter((bar): bar is number => Number.isInteger(bar) && bar >= 0)
    : []
  return {
    at: saved.at,
    music,
    added: countOf(saved.added),
    removed: countOf(saved.removed),
    bars,
    ...(saved.created === true ? { created: true as const } : {}),
    ...(typeof saved.restored === 'number' ? { restored: saved.restored } : {}),
  }
}

function sanitize(persisted: unknown): HistoryState {
  const moments: Record<string, readonly Moment[]> = {}
  const saved = isRecord(persisted) ? persisted.moments : undefined
  if (isRecord(saved))
    for (const [key, list] of Object.entries(saved)) {
      if (!Array.isArray(list)) continue
      const kept = list.map(momentOf).filter((moment): moment is Moment => moment !== null)
      if (kept.length > 0) moments[key] = kept.slice(0, MOMENTS_KEPT)
    }
  return { moments }
}

export const savedHistory = (state: HistoryState): unknown => ({
  moments: Object.fromEntries(
    Object.entries(state.moments).map(([key, list]) => [
      key,
      list.map((moment) => ({ ...moment, music: savedMusic(moment.music) })),
    ]),
  ),
})

export function momentGoingOn(moments: readonly Moment[], at: number): Moment | undefined {
  const [newest] = moments
  const ended =
    !newest || newest.created || newest.restored !== undefined || at - newest.at >= MOMENT_SPAN_MS
  return ended ? undefined : newest
}

export function withMoment(moments: readonly Moment[], moment: Moment): readonly Moment[] {
  const joined = moment.restored === undefined ? momentGoingOn(moments, moment.at) : undefined
  const next = joined ? [{ ...moment, at: joined.at }, ...moments.slice(1)] : [moment, ...moments]
  return next.slice(0, MOMENTS_KEPT)
}

const NO_MOMENTS: readonly Moment[] = []

export const selectMoments =
  (key: string) =>
  (state: HistoryState): readonly Moment[] =>
    state.moments[key] ?? NO_MOMENTS
