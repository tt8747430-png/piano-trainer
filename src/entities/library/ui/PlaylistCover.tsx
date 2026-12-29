import { useMemo } from 'react'
import { ItemPicture, type ItemPictureSize } from '@piano/ui/music'
import { incipitOf, isPiece, useRepertoire } from '@/entities/piece/@x/library'
import type { ShelvedPlaylist } from '../model/arrangement'

const SONGS_SHOWN = 4

export function PlaylistCover({
  playlist: { items, look },
  size,
}: {
  playlist: Pick<ShelvedPlaylist, 'items' | 'look'>
  size: ItemPictureSize
}) {
  const repertoire = useRepertoire()
  const openings = useMemo(
    () =>
      items
        .flatMap((id) => {
          const entry = repertoire.entry(id)
          return entry && isPiece(entry) ? [entry] : []
        })
        .slice(0, SONGS_SHOWN)
        .map(incipitOf),
    [items, repertoire],
  )
  return <ItemPicture size={size} picture={{ kind: 'pages', paint: look.paint, openings }} />
}
