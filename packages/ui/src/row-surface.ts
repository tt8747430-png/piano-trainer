import { createContext, use } from 'react'

export type RowSurface = 'page' | 'card' | 'panel' | 'band' | 'columns'

export type GroundKind = 'page' | 'panel' | 'popover'

export const Surface = createContext<RowSurface>('page')

export const GroundContext = createContext<GroundKind>('page')

export function useRowSurface(): RowSurface {
  return use(Surface)
}

export function useCompactRows(): boolean {
  const surface = useRowSurface()
  return surface === 'band' || surface === 'panel'
}
