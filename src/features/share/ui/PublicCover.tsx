import { coverPaint, ItemPicture, type ItemPictureOf, type ItemPictureSize } from '@piano/ui/music'
import { useMemo } from 'react'
import type { PublicEntryFace } from '@/shared/api/public-library'
import { openingBars } from '../model/opening-bars'
import { songOpening } from '../model/song-opening'

function pictureOf(entry: PublicEntryFace): ItemPictureOf {
  const paint = coverPaint(entry.id)
  const opening = songOpening(entry)
  const bars = opening ? null : openingBars(entry)
  return entry.kind === 'pattern' || bars
    ? { kind: 'chords', bars, paint }
    : { kind: 'opening', opening, paint }
}

export function PublicCover({ entry, size }: { entry: PublicEntryFace; size: ItemPictureSize }) {
  const picture = useMemo(() => pictureOf(entry), [entry])
  return <ItemPicture picture={picture} size={size} />
}
