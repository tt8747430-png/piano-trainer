import type { PersonalSongId, PiecesStore } from '@/entities/piece'
import type { TakesStore } from '@/entities/take'

export function deleteSong(pieces: PiecesStore, takes: TakesStore, id: PersonalSongId): void {
  pieces.setState((state) => ({ songs: state.songs.filter((song) => song.id !== id) }))
  takes.setState((state) => ({ takes: state.takes.filter((take) => take.pieceId !== id) }))
}
