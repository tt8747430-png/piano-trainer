import { useMemo } from 'react'
import { usePatternsRepository } from '@/entities/pattern'
import {
  arrangePiece,
  flowCasts,
  flowOf,
  focusPiece,
  layoutOf,
  type ChartPiece,
  type LayoutRef,
  type PracticeChoice,
} from '@/entities/piece'
import type { Performance } from '@piano/music/arrangement'

export interface PlayedMovement {
  readonly piece: ChartPiece
  readonly performance: Performance
}

export function usePlayedMovements(
  piece: ChartPiece | undefined,
  shown: Performance,
  layout: LayoutRef,
  choiceOf: (piece: ChartPiece) => PracticeChoice,
): readonly PlayedMovement[] {
  const patterns = usePatternsRepository()
  return useMemo(() => {
    if (!piece) return []
    const kept = layoutOf(piece, layout).format?.flows
    const open = flowOf(piece).id
    return flowCasts(piece)
      .filter(({ id }) => id === open || kept === undefined || kept.includes(id))
      .map(({ id }) => {
        if (id === open) return { piece, performance: shown }
        const movement = focusPiece(piece, id)
        return {
          piece: movement,
          performance: arrangePiece(movement, choiceOf(movement), patterns),
        }
      })
  }, [piece, shown, layout, choiceOf, patterns])
}
