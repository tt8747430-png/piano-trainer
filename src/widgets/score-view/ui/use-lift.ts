import { useRef } from 'react'
import { moveOf, type MoveTarget } from '@piano/music/notation'
import { spaceOf, useScoreLook, type ScoreLayout } from '@piano/ui/score'
import type { OnItemMove } from './use-move-grab'

export function useLift(
  layout: ScoreLayout,
  onItemMove: OnItemMove,
): (target: MoveTarget, by: number, joins: boolean) => boolean {
  const { moves } = useScoreLook()
  const lifted = useRef(0)
  return (target, by, joins) => {
    if (!joins) lifted.current = moveOf(moves, target.ref, target.part)?.y ?? 0
    const y = Math.round(lifted.current - by / (spaceOf(layout) / 2))
    return onItemMove(target, { x: 0, y }, joins)
  }
}
