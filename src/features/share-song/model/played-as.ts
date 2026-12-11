import { isDegreePiece, isOwnSongId, musicOf, type Piece } from '@/entities/piece'
import type { RememberedView } from '@/entities/views'
import { SONG_VERSIONS, type SongVersion } from '@/features/practice'
import { isOneOf } from '@/shared/lib'
import { TRANSPOSITION_RANGE } from '@/shared/lib/music'

const isSongVersion: (value: unknown) => value is SongVersion = isOneOf(SONG_VERSIONS)
import type { PlayedAs } from './piece-link'
import type { SongToShare } from './use-share-song'

export function playedAs(_piece: Piece, remembered: RememberedView | undefined): PlayedAs {
  const transpose = remembered?.transpose
  const read =
    typeof transpose === 'number' &&
    Number.isInteger(transpose) &&
    transpose >= TRANSPOSITION_RANGE.min &&
    transpose <= TRANSPOSITION_RANGE.max
  return {
    transpose: read ? transpose : 0,
    version: isSongVersion(remembered?.version) ? remembered.version : 'original',
  }
}

export function songToShare(
  piece: Piece,
  title: string,
  remembered: RememberedView | undefined,
): SongToShare | null {
  if (!isOwnSongId(piece.id))
    return { kind: 'piece', id: piece.id, title, played: playedAs(piece, remembered) }
  return isDegreePiece(piece) ? null : { kind: 'own', song: { title, music: musicOf(piece) } }
}
