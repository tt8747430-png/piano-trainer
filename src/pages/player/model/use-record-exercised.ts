import { useEffect } from 'react'
import { useProgressStoreApi } from '@/entities/progress'
import { recordExercised } from '@/features/progress'

interface Exercised {
  readonly exerciseId: string
  readonly playing: boolean
  readonly beatGroup: number
  readonly beatGroups: number
}

export function useRecordExercised({
  exerciseId,
  playing,
  beatGroup,
  beatGroups,
}: Exercised): void {
  const progress = useProgressStoreApi()
  const reachedEnd = playing && beatGroup === beatGroups - 1
  useEffect(() => {
    if (reachedEnd) recordExercised(progress, exerciseId, new Date())
  }, [reachedEnd, progress, exerciseId])
}
