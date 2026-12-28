import { createContext, use, useEffect } from 'react'

export const EngravingCount = createContext<((by: 1 | -1) => void) | null>(null)

export function useEngraving(engraving: boolean): void {
  const count = use(EngravingCount)
  useEffect(() => {
    if (!engraving || !count) return
    count(1)
    return () => count(-1)
  }, [engraving, count])
}
