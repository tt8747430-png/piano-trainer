import type { Recording, SyncPoint } from '@/shared/lib/schedule'

export const RECORDING_NAME_MAX = 80

export interface SongRecordings {
  readonly added: readonly Recording[]
  readonly chosen?: string
}

export const NO_RECORDINGS: SongRecordings = { added: [] }

export const UNSYNCED: readonly SyncPoint[] = [{ bar: 1, at: 0 }]
