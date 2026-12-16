import { IncipitStaff, type Entry } from '@/entities/piece/@x/library'
import { TileMark } from '@/shared/ui'
import { useLibrary } from '../model/context'
import { FOLDER_PICTURE_ICONS } from './folder-pictures'

export function PieceMark({ entry }: { entry: Entry }) {
  const look = useLibrary((state) => state.songLooks[entry.id])
  if (look) return <TileMark large icon={FOLDER_PICTURE_ICONS[look.picture]} paint={look.paint} />
  return <IncipitStaff entry={entry} slot="row-tile" className="size-11 shrink-0 rounded-control" />
}
