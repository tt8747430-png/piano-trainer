import { Cable, Globe, GraduationCap, Mic, Target, type LucideIcon } from 'lucide-react'
import type { MilestoneId } from '@/entities/progress'
import type { Paint } from '@piano/ui'

export interface Sign {
  readonly icon: LucideIcon
  readonly paint: Paint
}

export const MILESTONE_SIGN: Readonly<Record<MilestoneId, Sign>> = {
  'first-lesson': { icon: GraduationCap, paint: 'yellow' },
  'first-recording': { icon: Mic, paint: 'sand' },
  'first-published': { icon: Globe, paint: 'sky' },
  'first-midi': { icon: Cable, paint: 'lilac' },
  'perfect-take': { icon: Target, paint: 'grass' },
}
