import { isPiece, type Entry, type Piece, type PieceId, type SharedSong } from '@/entities/piece'
import type { SharedEntry } from './playlist-share'

const kept = new WeakMap<SharedSong, Piece>()

export function pieceOfShared(song: SharedSong): Piece {
  const known = kept.get(song)
  if (known) return known
  const piece: Piece = {
    id: `shared:${song.title}`,
    kind: 'song',
    ...song.music,
    title: song.title,
  }
  kept.set(song, piece)
  return piece
}

export const sharedPieces = (
  entries: readonly SharedEntry[],
  entryOf: (id: PieceId) => Entry | undefined,
): Piece[] =>
  entries.flatMap((entry) => {
    if (entry.kind === 'own') return [pieceOfShared(entry.song)]
    const found = entryOf(entry.id)
    return found && isPiece(found) ? [found] : []
  })
