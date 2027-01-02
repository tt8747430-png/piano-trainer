import type { ShelvedPlaylist } from '@/entities/library'
import {
  isPersonalSongId,
  readSharedSong,
  savedMusic,
  SHARED_GRID,
  SHARED_LAYOUTS,
  type Piece,
  type PieceId,
  type SharedSong,
  type Songs,
} from '@/entities/piece'
import type { PlaylistShare, SharedPlaylist } from '@/shared/api/groups'
import type { Json } from '@/shared/api/supabase'
import { isRecord } from '@/shared/lib'
import { songToShare } from './played-as'

const PLACES_SHARED_LAYOUTS = 2

export type SharedEntry =
  | { readonly kind: 'built-in'; readonly id: PieceId }
  | { readonly kind: 'own'; readonly song: SharedSong }

export interface PlaylistNow extends PlaylistShare {
  readonly complete: boolean
}

export const songsKeptFor = (
  { complete, ...playlist }: PlaylistNow,
  online: SharedPlaylist | undefined,
): PlaylistShare => (complete || !online ? playlist : { ...playlist, songs: online.songs })

export function playlistShareOf(
  playlist: ShelvedPlaylist,
  name: string,
  repository: Songs,
  pieceOf: (id: PieceId) => Piece | undefined,
  titleOf: (piece: Piece) => string,
): PlaylistNow {
  const songs = playlist.items.flatMap((id): Json[] => {
    const piece = pieceOf(id)
    if (!piece) return isPersonalSongId(id) ? [] : [{ kind: 'built-in', id }]
    const shared = songToShare(repository, piece, titleOf(piece), undefined)
    if (!shared) return []
    if (shared.kind === 'piece') return [{ kind: 'built-in', id }]
    return [
      JSON.parse(
        JSON.stringify({
          kind: 'own',
          grid: SHARED_GRID,
          format: SHARED_LAYOUTS,
          title: shared.song.title,
          ...savedMusic(shared.song.music),
        }),
      ),
    ]
  })
  return {
    playlistKey: playlist.id,
    name,
    picture: playlist.look.picture,
    paint: playlist.look.paint,
    songs,
    complete: playlist.items.every((id) => pieceOf(id) || !isPersonalSongId(id)),
  }
}

export function readSharedEntries(songs: readonly Json[]): SharedEntry[] {
  return songs.flatMap((song): SharedEntry[] => {
    if (!isRecord(song)) return []
    if (song.kind === 'built-in' && typeof song.id === 'string')
      return [{ kind: 'built-in', id: song.id }]
    if (song.kind !== 'own') return []
    const { kind: _kind, grid, format, ...rest } = song
    const read = readSharedSong(rest, {
      halfGrid: grid !== SHARED_GRID,
      oneLayout: format !== SHARED_LAYOUTS && format !== PLACES_SHARED_LAYOUTS,
      placesShared: format !== SHARED_LAYOUTS,
    })
    return read ? [{ kind: 'own', song: read }] : []
  })
}
