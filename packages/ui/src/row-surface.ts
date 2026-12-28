import { createContext, use } from 'react'

export type RowSurface = 'page' | 'card' | 'fill' | 'panel' | 'band'

export const Surface = createContext<RowSurface>('page')

export function useRowSurface(): RowSurface {
  return use(Surface)
}
