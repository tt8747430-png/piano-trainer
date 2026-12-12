import { createContext, use } from 'react'

export type RowSurface = 'fill' | 'sheet' | 'panel' | 'band'

export const Surface = createContext<RowSurface>('fill')

export function useRowSurface(): RowSurface {
  return use(Surface)
}
