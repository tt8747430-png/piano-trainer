import { IncipitStaff, type Entry } from '@/entities/piece/@x/library'
import { TileMark } from '@/shared/ui'
import { useLibrary } from '../model/context'
import { FOLDER_PICTURE_ICONS } from './folder-pictures'

export function PieceMark({ entry, large = false }: { entry: Entry; large?: boolean }) {
  const look = useLibrary((state) => state.songLooks[entry.id])
  if (look)
    return (
      <TileMark
        large
        icon={FOLDER_PICTURE_ICONS[look.picture]}
        paint={look.paint}
        className={large ? 'size-14' : undefined}
      />
    )
  return (
    <IncipitStaff
      entry={entry}
      slot="row-tile"
      className={large ? 'size-14 shrink-0 rounded-control' : 'size-11 shrink-0 rounded-control'}
    />
  )
}
