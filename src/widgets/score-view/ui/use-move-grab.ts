import { swallowClick } from '@piano/ui/lib'
import { type PointerEvent } from 'react'
import { NO_OFFSET } from '@piano/music'
import { moveOf, type MoveTarget } from '@piano/music/notation'
import type { SheetGestures } from '../model/sheet-gestures'
import { leftToScroll } from '../model/tap-through'
import { useScoreDrag } from '../model/use-score-drag'
import { spaceOf, useScoreLook, type ScoreLayout } from '@piano/ui/score'

const SLIP = 8

export type OnItemMove = SheetGestures['onItemMove']

export function useMoveGrab(
  layout: ScoreLayout,
  onItemMove: OnItemMove,
): (target: MoveTarget, event: PointerEvent<HTMLElement>, chosen?: boolean) => void {
  const drag = useScoreDrag()
  const { moves } = useScoreLook()
  return (target, event, chosen = false) => {
    if (event.button !== 0 || event.shiftKey) return
    event.stopPropagation()
    if (leftToScroll(event, chosen)) return
    const half = spaceOf(layout) / 2
    const start = moveOf(moves, target.ref, target.part) ?? NO_OFFSET
    let joins = false
    drag(event, {
      slip: SLIP,
      move: ({ dx, dy }) => {
        joins =
          onItemMove(
            target,
            { x: Math.round(start.x + dx / half), y: Math.round(start.y - dy / half) },
            joins,
          ) || joins
      },
      drop: ({ moved }) => {
        if (moved) swallowClick()
      },
    })
  }
}
