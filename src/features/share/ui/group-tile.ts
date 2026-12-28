import { COVER_PICTURE_ICONS } from '@piano/ui/music'
import { Users, type LucideIcon } from 'lucide-react'
import type { Paint } from '@piano/ui'
import { lookOf } from '../model/group-look'

export function groupTile(saved: { readonly picture: string; readonly paint: string }): {
  icon: LucideIcon
  paint: Paint
} {
  const { picture, paint } = lookOf(saved)
  return { icon: picture ? COVER_PICTURE_ICONS[picture] : Users, paint }
}
