import { isMovementOf, type PieceId, type Songs } from '@/entities/piece'
import type { RecordingsStore } from '@/entities/recording'
import type { TakesStore } from '@/entities/take'

export interface SongStores {
  readonly songs: Songs
  readonly takes: TakesStore
  readonly recordings: RecordingsStore
}

export function deleteSong({ songs, takes, recordings }: SongStores, id: PieceId): void {
  if (!songs.editing(id)?.remove(id)) return
  takes.setState((state) => ({
    takes: state.takes.filter((take) => !isMovementOf(take.pieceId, id)),
  }))
  recordings.setState((state) => ({
    songs: Object.fromEntries(
      Object.entries(state.songs).filter(([key]) => !isMovementOf(key, id)),
    ),
  }))
}
