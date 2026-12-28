import { Pause, Play, Square, type LucideIcon } from 'lucide-react'

const SOLID: ReadonlySet<LucideIcon> = new Set([Play, Pause, Square])

export const filled = (Icon: LucideIcon) => (SOLID.has(Icon) ? 'fill-current' : undefined)
