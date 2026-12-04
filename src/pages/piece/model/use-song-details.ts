import { NO_DETAILS, useLibrary, type SongDetails } from '@/entities/library'
import type { PieceId } from '@/entities/piece'

export function useSongDetails(id: PieceId): SongDetails {
  return useLibrary((state) => state.songDetails[id]) ?? NO_DETAILS
}
