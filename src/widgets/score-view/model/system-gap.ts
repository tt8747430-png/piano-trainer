import { fullLayout, SYSTEM_SPACE, type LayoutFormat } from '@/entities/piece'
import { SPACE_PX } from '@/shared/ui/score'

export const SYSTEM_GAP = 16

export const systemGap = (layout: LayoutFormat | undefined): number =>
  Math.max(0, SYSTEM_GAP + (fullLayout(layout).systemSpace - SYSTEM_SPACE.standard) * SPACE_PX)
