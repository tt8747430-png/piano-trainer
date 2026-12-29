import { useMemo } from 'react'
import { incipitOf, useRepertoire } from '@/entities/piece'
import type { SharedPlaylist } from '@/shared/api/groups'
import { COVER_PAINTS, ItemPicture, type ItemPictureSize } from '@piano/ui/music'
import { isOneOf } from '@piano/ui/lib'
import { readSharedEntries } from '../model/playlist-share'
import { sharedPieces } from '../model/shared-piece'

const isCoverPaint = isOneOf(COVER_PAINTS)

export function SharedPlaylistCover({
  playlist,
  size,
  className,
}: {
  playlist: SharedPlaylist
  size: ItemPictureSize
  className?: string
}) {
  const repertoire = useRepertoire()
  const openings = useMemo(
    () =>
      sharedPieces(readSharedEntries(playlist.songs), (id) => repertoire.entry(id)).map(incipitOf),
    [playlist.songs, repertoire],
  )
  return (
    <ItemPicture
      size={size}
      className={className}
      picture={{
        kind: 'pages',
        paint: isCoverPaint(playlist.paint) ? playlist.paint : 'grass',
        openings,
        owner: playlist.mine ? undefined : playlist.ownerName,
      }}
    />
  )
}
