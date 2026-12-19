import { use, type CSSProperties } from 'react'
import { moveOf, TEXT } from '@/shared/lib/notation'
import { HEAD_STEP, MovesShown } from './score/score-shown'

export function useHeadMove(ref: string): CSSProperties | undefined {
  const moved = moveOf(use(MovesShown), ref, TEXT)
  return moved && (moved.x !== 0 || moved.y !== 0)
    ? { translate: `${moved.x * HEAD_STEP}px ${-moved.y * HEAD_STEP}px` }
    : undefined
}
