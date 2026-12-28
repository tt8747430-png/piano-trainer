import { ItemPicture } from '@piano/ui/music'
import { usePlaylistName, type ShelvedPlaylist } from '@/entities/library'
import type { RowFaceProps } from '@piano/ui'
import { useHoldsLine, type PlaylistHolds } from './use-holds-line'

export function usePlaylistFace(
  playlist: ShelvedPlaylist,
  holds: PlaylistHolds,
): RowFaceProps & { title: string } {
  const nameOf = usePlaylistName()
  return {
    title: nameOf(playlist),
    detail: useHoldsLine(holds),
    size: 'place',
    lead: <ItemPicture picture={{ kind: 'pages', paint: playlist.look.paint }} size="row" />,
  }
}
