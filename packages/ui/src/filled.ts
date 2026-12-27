import { Play, Square, type LucideIcon } from 'lucide-react'

export const filled = (Icon: LucideIcon) =>
  Icon === Play || Icon === Square ? 'fill-current' : undefined
