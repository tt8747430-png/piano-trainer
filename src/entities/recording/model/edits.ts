import type { Recording, SyncPoint } from '@/shared/lib/schedule'
import { RECORDING_NAME_MAX, UNSYNCED, type SongRecordings } from './types'

const changed = (
  song: SongRecordings,
  id: string,
  change: (recording: Recording) => Recording,
): SongRecordings => ({
  ...song,
  added: song.added.map((each) => (each.id === id ? change(each) : each)),
})

export const withRecording = (song: SongRecordings, recording: Recording): SongRecordings => ({
  added: [...song.added, recording],
  chosen: recording.id,
})

export function withoutRecording(song: SongRecordings, id: string): SongRecordings {
  const added = song.added.filter((each) => each.id !== id)
  return song.chosen === undefined || song.chosen === id ? { added } : { ...song, added }
}

export const chosenRecording = (song: SongRecordings, id: string): SongRecordings => ({
  ...song,
  chosen: id,
})

export function renamedRecording(song: SongRecordings, id: string, name: string): SongRecordings {
  const kept = name.trim().slice(0, RECORDING_NAME_MAX)
  return kept === '' ? song : changed(song, id, (each) => ({ ...each, name: kept }))
}

const inOrder = (points: readonly SyncPoint[]): SyncPoint[] =>
  points.toSorted((a, b) => a.bar - b.bar || (a.beat ?? 0) - (b.beat ?? 0))

const samePlace = (a: SyncPoint, b: SyncPoint): boolean =>
  a.bar === b.bar && (a.beat ?? 0) === (b.beat ?? 0)

export function withSyncPoint(sync: readonly SyncPoint[], point: SyncPoint): readonly SyncPoint[] {
  const at = Math.max(0, point.at)
  const placed = inOrder([...sync.filter((each) => !samePlace(each, point)), { ...point, at }])
  const index = placed.findIndex((each) => samePlace(each, point))
  return placed.filter((each, i) => i === index || (i < index ? each.at < at : each.at > at))
}

export function withoutSyncPoint(sync: readonly SyncPoint[], point: SyncPoint) {
  const left = sync.filter((each) => !samePlace(each, point))
  return left.length > 0 ? left : UNSYNCED
}

export const syncedRecording = (
  song: SongRecordings,
  id: string,
  sync: readonly SyncPoint[],
): SongRecordings => changed(song, id, (each) => ({ ...each, sync }))
