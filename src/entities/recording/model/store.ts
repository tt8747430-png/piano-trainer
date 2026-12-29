import type { StoreApi } from 'zustand/vanilla'
import { createSavedStore, isRecord, type SavingOptions } from '@/shared/lib'
import type { Recording, SyncPoint } from '@/shared/lib/schedule'
import { NO_RECORDINGS, RECORDING_NAME_MAX, UNSYNCED, type SongRecordings } from './types'

export const RECORDINGS_STORAGE_KEY = 'pt-recordings'
export const RECORDINGS_VERSION = 1

export interface RecordingsState {
  readonly songs: Readonly<Record<string, SongRecordings>>
}

export type RecordingsStore = StoreApi<RecordingsState>

export const createRecordingsStore = (saving: SavingOptions = {}): RecordingsStore =>
  createSavedStore(
    {
      key: RECORDINGS_STORAGE_KEY,
      version: RECORDINGS_VERSION,
      initial: { songs: {} },
      read: sanitize,
      write: ({ songs }) => ({ songs }),
      steps: {},
    },
    saving,
  )

const amount = (value: unknown, least: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= least

function pointOf(saved: unknown): SyncPoint[] {
  if (!isRecord(saved)) return []
  const { bar, beat, at } = saved
  if (!amount(bar, 1) || !Number.isInteger(bar) || !amount(at, 0)) return []
  return [{ bar, at, ...(amount(beat, 0) ? { beat } : {}) }]
}

function recordingOf(saved: unknown): Recording[] {
  if (!isRecord(saved)) return []
  const { id, name, src, sync, tuning } = saved
  if (typeof id !== 'string' || typeof src !== 'string' || id === '' || src === '') return []
  const points = Array.isArray(sync) ? sync.flatMap(pointOf) : []
  return [
    {
      id,
      src,
      sync: points.length > 0 ? points : UNSYNCED,
      ...(typeof name === 'string' && name !== ''
        ? { name: name.slice(0, RECORDING_NAME_MAX) }
        : {}),
      ...(amount(tuning, 1) ? { tuning } : {}),
    },
  ]
}

function songOf(saved: unknown): SongRecordings {
  if (!isRecord(saved)) return NO_RECORDINGS
  const added = Array.isArray(saved.added) ? saved.added.flatMap(recordingOf) : []
  return { added, ...(typeof saved.chosen === 'string' ? { chosen: saved.chosen } : {}) }
}

const isEmpty = (song: SongRecordings): boolean =>
  song.added.length === 0 && song.chosen === undefined

function sanitize(saved: unknown): RecordingsState {
  const kept = isRecord(saved) && isRecord(saved.songs) ? saved.songs : {}
  const songs = Object.entries(kept).flatMap(([id, song]) => {
    const read = songOf(song)
    return isEmpty(read) ? [] : [[id, read] as const]
  })
  return { songs: Object.fromEntries(songs) }
}

export const recordingsOfSong = ({ songs }: RecordingsState, songId: string): SongRecordings =>
  songs[songId] ?? NO_RECORDINGS

export function editRecordings(
  store: RecordingsStore,
  songId: string,
  edit: (song: SongRecordings) => SongRecordings,
): void {
  store.setState((state) => {
    const { [songId]: _was, ...others } = state.songs
    const next = edit(recordingsOfSong(state, songId))
    return { songs: isEmpty(next) ? others : { ...others, [songId]: next } }
  })
}

export const keptRecordingFiles = (
  { songs }: RecordingsState,
  otherSaves: readonly string[] = [],
): ReadonlySet<string> =>
  new Set(
    [songs, ...otherSaves.map((json) => sanitize(savedState(json)).songs)].flatMap((each) =>
      Object.values(each).flatMap(({ added }) => added.map(({ src }) => src)),
    ),
  )

function savedState(json: string): unknown {
  try {
    const saved: unknown = JSON.parse(json)
    return isRecord(saved) ? saved.state : undefined
  } catch {
    return undefined
  }
}
