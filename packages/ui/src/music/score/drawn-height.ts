import { createContext, use, useEffect } from 'react'

export const DrawnHeight = createContext<((height: number) => void) | null>(null)

export function useDrawnHeight(height: number | undefined): void {
  const tell = use(DrawnHeight)
  useEffect(() => {
    if (height !== undefined) tell?.(height)
  }, [height, tell])
}
