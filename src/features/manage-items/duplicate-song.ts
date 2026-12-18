import { musicOf, type ChartPiece, type PersonalSongId, type PiecesStore } from '@/entities/piece'
import { addSong } from './add-song'

export function duplicateSong(
  store: PiecesStore,
  piece: ChartPiece,
  title: string,
): PersonalSongId {
  return addSong(store, { title, music: musicOf(piece) })
}
