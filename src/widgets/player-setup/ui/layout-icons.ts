import type { PhoneSheetView } from '@piano/ui/lib'
import { FileText, GalleryHorizontalEnd, Rows3, type LucideIcon } from 'lucide-react'

export const LAYOUT_ICONS: Readonly<Record<PhoneSheetView, LucideIcon>> = {
  page: FileText,
  reflow: Rows3,
  panorama: GalleryHorizontalEnd,
}
