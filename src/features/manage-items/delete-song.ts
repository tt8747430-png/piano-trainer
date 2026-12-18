import type { PieceId, Songs } from '@/entities/piece'
import type { TakesStore } from '@/entities/take'

export function deleteSong(songs: Songs, takes: TakesStore, id: PieceId): void {
  if (!songs.editing(id)?.remove(id)) return
  takes.setState((state) => ({ takes: state.takes.filter((take) => take.pieceId !== id) }))
}
