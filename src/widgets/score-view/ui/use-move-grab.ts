import { use, type PointerEvent } from 'react'
import { followDrag, swallowClick, zoomOf } from '@/shared/lib'
import { NO_OFFSET, type Offset } from '@/shared/lib/music'
import { moveOf, type MoveTarget } from '@/shared/lib/notation'
import { leftToScroll } from '../model/tap-through'
import { MovesShown, spaceOf, type ScoreLayout } from '@/shared/ui/score'

export type OnItemMove = (target: MoveTarget, offset: Offset, joins: boolean) => boolean

export function useMoveGrab(
  layout: ScoreLayout,
  onItemMove: OnItemMove | undefined,
): ((target: MoveTarget, event: PointerEvent<HTMLElement>, chosen?: boolean) => void) | undefined {
  const moves = use(MovesShown)
  if (!onItemMove) return undefined
  return (target, event, chosen = false) => {
    if (event.button !== 0 || event.shiftKey) return
    event.stopPropagation()
    if (leftToScroll(event, chosen)) return
    const element = event.currentTarget
    const zoom = zoomOf(element)
    const half = spaceOf(layout) / 2
    const start = moveOf(moves, target.ref, target.part) ?? NO_OFFSET
    const x = event.clientX
    const y = event.clientY
    let held = false
    let joins = false
    followDrag(
      (moved) => {
        const dx = (moved.clientX - x) / zoom
        const dy = (moved.clientY - y) / zoom
        if (!held && Math.hypot(dx, dy) < 8) return
        held = true
        joins =
          onItemMove(
            target,
            { x: Math.round(start.x + dx / half), y: Math.round(start.y - dy / half) },
            joins,
          ) || joins
      },
      () => {
        if (held) swallowClick()
      },
    )
  }
}
