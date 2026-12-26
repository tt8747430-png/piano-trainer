import {
  isDegreePiece,
  musicOf,
  type Piece,
  SONG_VERSIONS,
  type Songs,
  type SongVersion,
} from '@/entities/piece'
import type { RememberedView } from '@/entities/views'
import { isOneOf } from '@/shared/lib'
import { noteParam, parseNoteName, TRANSPOSITION_RANGE } from '@/shared/lib/music'

const isSongVersion: (value: unknown) => value is SongVersion = isOneOf(SONG_VERSIONS)
import type { PlayedAs } from './piece-link'
import type { SongToShare } from './use-share-song'

function playedAs(_piece: Piece, remembered: RememberedView | undefined): PlayedAs {
  const transpose = remembered?.transpose
  const read =
    typeof transpose === 'number' &&
    Number.isInteger(transpose) &&
    transpose >= TRANSPOSITION_RANGE.min &&
    transpose <= TRANSPOSITION_RANGE.max
  const tonic = typeof remembered?.tonic === 'string' ? parseNoteName(remembered.tonic) : null
  return {
    transpose: read ? transpose : 0,
    tonic: tonic ? noteParam(tonic) : undefined,
    version: isSongVersion(remembered?.version) ? remembered.version : 'original',
  }
}

export function songToShare(
  songs: Songs,
  piece: Piece,
  title: string,
  remembered: RememberedView | undefined,
): SongToShare | null {
  if (!songs.editing(piece.id))
    return { kind: 'piece', id: piece.id, title, played: playedAs(piece, remembered) }
  return isDegreePiece(piece) ? null : { kind: 'music', song: { title, music: musicOf(piece) } }
}
