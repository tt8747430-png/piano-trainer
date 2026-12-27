import { Archive, FolderInput, Heart, Pencil, Trash2, Upload, type LucideIcon } from 'lucide-react'
import type { BarAction } from '@/entities/settings'
import type { Paint } from '@/shared/ui'

export const BAR_ICONS: Readonly<Record<BarAction, LucideIcon>> = {
  favourite: Heart,
  edit: Pencil,
  move: FolderInput,
  export: Upload,
  archive: Archive,
  delete: Trash2,
}

export const BAR_PAINTS: Readonly<Record<BarAction, Paint>> = {
  favourite: 'sand',
  edit: 'grass',
  move: 'sky',
  export: 'grass',
  archive: 'lilac',
  delete: 'sand',
}
