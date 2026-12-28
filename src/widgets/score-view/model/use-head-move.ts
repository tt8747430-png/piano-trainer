import { type CSSProperties } from 'react'
import { moveOf, TEXT } from '@piano/music/notation'
import { HEAD_STEP, useScoreLook } from '@piano/ui/score'

export function useHeadMove(ref: string | undefined): CSSProperties | undefined {
  const { moves } = useScoreLook()
  const moved = ref === undefined ? undefined : moveOf(moves, ref, TEXT)
  return moved && (moved.x !== 0 || moved.y !== 0)
    ? { translate: `${moved.x * HEAD_STEP}px ${-moved.y * HEAD_STEP}px` }
    : undefined
}
