import { musicOf, type ChartPiece, type OwnSongId, type PiecesStore } from '@/entities/piece'
import { addSong } from './make-song'

export function duplicateSong(store: PiecesStore, piece: ChartPiece, title: string): OwnSongId {
  return addSong(store, { title, music: musicOf(piece) })
}
