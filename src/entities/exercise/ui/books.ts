import { PAGE_PICTURES, type Tile } from '@piano/ui/music'
import { BookOpen, Hand, type LucideIcon } from 'lucide-react'
import type { Group } from '@/entities/group/@x/exercise'
import { type Paint } from '@piano/ui'

const SHELF_ICON: Readonly<Record<NonNullable<Group['icon']>, LucideIcon>> = {
  hand: Hand,
  book: BookOpen,
}

function painted(group: Group): Paint {
  if (!group.paint) throw new Error(`The exercise group or shelf "${group.key}" has no paint`)
  return group.paint
}

export function shelfTile(shelf: Group): Tile {
  if (!shelf.icon) throw new Error(`The exercise shelf "${shelf.key}" has no icon`)
  return {
    icon: SHELF_ICON[shelf.icon],
    paint: painted(shelf),
    ...(shelf.picture ? { picture: PAGE_PICTURES[shelf.picture] } : {}),
  }
}

export const groupPaint = (group: Group): Paint => painted(group)
