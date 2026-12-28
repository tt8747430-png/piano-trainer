import { createContext, use, useEffect } from 'react'

export const EngravingCount = createContext<((change: (waiting: number) => number) => void) | null>(
  null,
)

export function useEngraving(engraving: boolean): void {
  const count = use(EngravingCount)
  useEffect(() => {
    if (!engraving || !count) return
    count((waiting) => waiting + 1)
    return () => count((waiting) => waiting - 1)
  }, [engraving, count])
}
