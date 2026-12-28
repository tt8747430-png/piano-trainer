import {
  COVER_PICTURE_ICONS,
  coverPaint,
  ItemPicture,
  type ItemPictureOf,
  type ItemPictureSize,
} from '@piano/ui/music'
import { keyShown } from '@piano/music'
import { useLocale } from '@piano/ui/lib'
import { incipitOf, isPiece, pieceKey, type Entry } from '@/entities/piece/@x/library'
import { useLibrary } from '../model/context'

export function PieceCover({
  entry,
  size,
  className,
}: {
  entry: Entry
  size: Exclude<ItemPictureSize, 'fill'>
  className?: string
}) {
  const locale = useLocale()
  const look = useLibrary((state) => state.songLooks[entry.id])
  const paint = coverPaint(entry.id)
  const picture: ItemPictureOf = look
    ? { kind: 'icon', icon: COVER_PICTURE_ICONS[look.picture], paint: look.paint }
    : isPiece(entry)
      ? { kind: 'opening', opening: incipitOf(entry), paint }
      : { kind: 'word', text: keyShown(pieceKey(entry), locale), paint }
  return <ItemPicture picture={picture} size={size} className={className} />
}
