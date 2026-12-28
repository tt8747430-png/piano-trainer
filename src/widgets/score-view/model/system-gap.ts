import { fullLayout, SYSTEM_SPACE, type LayoutFormat } from '@/entities/piece'
import { SYSTEM_GAP } from '@piano/ui/music'
import { SPACE_PX } from '@piano/ui/score'

export const systemGap = (layout: LayoutFormat | undefined): number =>
  Math.max(0, SYSTEM_GAP + (fullLayout(layout).systemSpace - SYSTEM_SPACE.standard) * SPACE_PX)
