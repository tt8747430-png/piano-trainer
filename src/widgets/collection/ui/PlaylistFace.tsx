import type { ShelvedPlaylist } from '@/entities/library'
import { RowFace } from '@/shared/ui'
import { usePlaylistFace } from './use-playlist-face'
import type { PlaylistHolds } from './use-holds-line'

export function PlaylistFace({
  playlist,
  holds,
}: {
  playlist: ShelvedPlaylist
  holds: PlaylistHolds
}) {
  return <RowFace {...usePlaylistFace(playlist, holds)} />
}
