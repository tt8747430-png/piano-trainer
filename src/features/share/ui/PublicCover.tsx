import { ItemPicture, type ItemPictureSize } from '@piano/ui/music'
import type { PublicEntry } from '@/shared/api/public-library'
import { itemPaint } from '../model/item-paint'
import { openingBars } from '../model/opening-bars'

export function PublicCover({ entry, size }: { entry: PublicEntry; size: ItemPictureSize }) {
  return (
    <ItemPicture
      picture={{ kind: 'chords', bars: openingBars(entry), paint: itemPaint(entry.id) }}
      size={size}
    />
  )
}
