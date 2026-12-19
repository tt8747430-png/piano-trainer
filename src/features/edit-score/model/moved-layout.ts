import type { LayoutFormat } from '@/entities/piece'
import { isNoOffset, type Offset } from '@/shared/lib/music'
import { moveReach, movedTo } from '@/shared/lib/notation'

export function movedLayout(
  layout: LayoutFormat | undefined,
  ref: string,
  part: string,
  offset: Offset | null,
): LayoutFormat {
  const was = layout ?? {}
  const moves = movedTo(
    was.moves,
    ref,
    part,
    offset && !isNoOffset(offset) ? { x: moveReach(offset.x), y: moveReach(offset.y) } : null,
  )
  const { moves: _old, ...rest } = was
  return moves ? { ...rest, moves } : rest
}
