import { Users, type LucideIcon } from 'lucide-react'
import { COVER_PICTURE_ICONS } from '@/entities/library'
import type { Paint } from '@/shared/ui'
import { lookOf } from '../model/group-look'

export function groupTile(saved: { readonly picture: string; readonly paint: string }): {
  icon: LucideIcon
  paint: Paint
} {
  const { picture, paint } = lookOf(saved)
  return { icon: picture ? COVER_PICTURE_ICONS[picture] : Users, paint }
}
