import type { LibraryLayout, ShelvedPlaylist } from '@/entities/library'
import type { PieceId } from '@/entities/piece'

interface NextInPlaylist {
  readonly playlist: ShelvedPlaylist
  readonly song: PieceId
}

export function nextInPlaylist(
  { playlists }: Pick<LibraryLayout, 'playlists'>,
  song: PieceId,
): NextInPlaylist | null {
  const playlist = playlists.find((each) => each.items.includes(song))
  const next = playlist?.items[playlist.items.indexOf(song) + 1]
  return playlist && next !== undefined ? { playlist, song: next } : null
}
