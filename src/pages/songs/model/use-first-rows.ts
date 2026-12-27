import { useDeferredValue, useEffect } from 'react'
import { createVisitState } from '@/shared/lib'

const FIRST_ROWS = 40

const useDrawn = createVisitState<boolean>()

export function useFirstRows(): <T>(rows: readonly T[]) => readonly T[] {
  const [drawn, setDrawn] = useDrawn('rows', false)
  const all = useDeferredValue(true, drawn)
  useEffect(() => {
    if (all) setDrawn(true)
  }, [all, setDrawn])
  return (rows) => (all ? rows : rows.slice(0, FIRST_ROWS))
}
