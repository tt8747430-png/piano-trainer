import { ItemPicture, type ItemPictureOf, type ItemPictureSize } from '@piano/ui/music'
import type { PublicEntry } from '@/shared/api/public-library'
import { itemPaint } from '../model/item-paint'
import { openingBars } from '../model/opening-bars'
import { songOpening } from '../model/song-opening'

function pictureOf(entry: PublicEntry): ItemPictureOf {
  const paint = itemPaint(entry.id)
  const opening = songOpening(entry)
  const bars = opening ? null : openingBars(entry)
  return entry.kind === 'pattern' || bars
    ? { kind: 'chords', bars, paint }
    : { kind: 'opening', opening: opening ?? { clef: 'treble', onsets: [] }, paint }
}

export function PublicCover({ entry, size }: { entry: PublicEntry; size: ItemPictureSize }) {
  return <ItemPicture picture={pictureOf(entry)} size={size} />
}
