import { use, useRef } from 'react'
import { moveOf, type MoveTarget } from '@piano/music/notation'
import { MovesShown, spaceOf, type ScoreLayout } from '@piano/ui/score'
import type { OnItemMove } from './use-move-grab'

export function useLift(
  layout: ScoreLayout,
  onItemMove: OnItemMove,
): (target: MoveTarget, by: number, joins: boolean) => boolean {
  const moves = use(MovesShown)
  const lifted = useRef(0)
  return (target, by, joins) => {
    if (!joins) lifted.current = moveOf(moves, target.ref, target.part)?.y ?? 0
    const y = Math.round(lifted.current - by / (spaceOf(layout) / 2))
    return onItemMove(target, { x: 0, y }, joins)
  }
}
