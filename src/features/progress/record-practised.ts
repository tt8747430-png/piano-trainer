import { localDay } from '@/shared/lib'
import type { PieceId } from '@/entities/piece'
import { withDay, type ProgressStore } from '@/entities/progress'

export function recordPractised(store: ProgressStore, pieceId: PieceId, now: Date): void {
  store.setState((state) =>
    withDay(
      { ...state, practised: { ...state.practised, [pieceId]: now.toISOString() } },
      localDay(now),
    ),
  )
}

export function recordExercised(
  store: ProgressStore,
  exercise: { readonly id: string; readonly scale?: string | undefined },
  now: Date,
): void {
  const day = localDay(now)
  store.setState((state) =>
    withDay(
      {
        ...state,
        exercised: {
          ...state.exercised,
          [exercise.id]: day,
          ...(exercise.scale === undefined ? {} : { [exercise.scale]: day }),
        },
      },
      day,
    ),
  )
}
