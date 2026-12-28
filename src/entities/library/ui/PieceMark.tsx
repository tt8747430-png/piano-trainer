import { COVER_PICTURE_ICONS } from '@piano/ui/music'
import { PieceIncipit, type Entry } from '@/entities/piece/@x/library'
import { cn } from '@piano/ui/lib'
import { TileMark } from '@piano/ui'
import { useLibrary } from '../model/context'

export function PieceMark({ entry, large = false }: { entry: Entry; large?: boolean }) {
  const look = useLibrary((state) => state.songLooks[entry.id])
  if (look)
    return (
      <TileMark
        large
        icon={COVER_PICTURE_ICONS[look.picture]}
        paint={look.paint}
        className={large ? 'size-14' : undefined}
      />
    )
  return (
    <PieceIncipit
      entry={entry}
      slot="row-tile"
      className={cn('shrink-0 rounded-control large-text:hidden', large ? 'size-14' : 'size-11')}
    />
  )
}
