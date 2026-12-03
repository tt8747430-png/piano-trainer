import type { StoreApi } from 'zustand/vanilla'
import { createSavedStore, isRecord, type SavingOptions } from '@/shared/lib'
import type { PieceMusic } from './music'
import { musicOfSaved } from './store'

export const HISTORY_STORAGE_KEY = 'pt-history'
export const HISTORY_VERSION = 1

/** The most moments a song keeps: the oldest goes as a new one comes. */
const MOMENTS_KEPT = 40
/** Saves this close to the newest moment join it, as Flat's Document History groups a sitting. */
export const MOMENT_SPAN_MS = 10 * 60 * 1000

/**
 * A moment of a song's music as saved (Flat's Document History, the boards' HISTVIEW): when, the
 * music as it was, and what changed since the moment before it: notes written and taken out, the
 * bars they are in (from 0), or what it was made from.
 */
export interface Moment {
  readonly at: number
  readonly music: PieceMusic
  readonly added: number
  readonly removed: number
  readonly bars: readonly number[]
  /** The song's first moment: what it was made from. */
  readonly created?: true
  /** A moment brought back: the time of the moment it restored. */
  readonly restored?: number
}

/** Each song's moments, newest first, by the music's own key (an own song's id, a version's piece id). */
export interface HistoryState {
  readonly moments: Readonly<Record<string, readonly Moment[]>>
}

export type HistoryStore = StoreApi<HistoryState>

const INITIAL: HistoryState = { moments: {} }

export const createHistoryStore = (saving: SavingOptions = {}): HistoryStore =>
  createSavedStore(
    { key: HISTORY_STORAGE_KEY, version: HISTORY_VERSION, initial: INITIAL, read: sanitize },
    saving,
  )

const count = (value: unknown): number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : 0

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
    added: count(saved.added),
    removed: count(saved.removed),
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

/**
 * A song's moments with `moment` written in: it joins the newest where that one was saved within
 * `MOMENT_SPAN_MS` and is neither its first nor a restore, else it comes first; the oldest past
 * `MOMENTS_KEPT` go.
 */
export function withMoment(moments: readonly Moment[], moment: Moment): readonly Moment[] {
  const [newest, ...older] = moments
  const joins =
    newest !== undefined &&
    !newest.created &&
    newest.restored === undefined &&
    moment.restored === undefined &&
    moment.at - newest.at < MOMENT_SPAN_MS
  return (joins ? [moment, ...older] : [moment, ...moments]).slice(0, MOMENTS_KEPT)
}

const NO_MOMENTS: readonly Moment[] = []

/** A song's moments, newest first; none where nothing was saved. */
export const selectMoments =
  (key: string) =>
  (state: HistoryState): readonly Moment[] =>
    state.moments[key] ?? NO_MOMENTS
