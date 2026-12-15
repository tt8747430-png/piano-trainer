import { createContext, useContext } from 'react'

export type Revealed =
  | Element
  | { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number }

export const RevealContext = createContext<((revealed: Revealed) => void) | null>(null)

export const useCanvasReveal = () => useContext(RevealContext)

export const FollowPlayheadContext = createContext(true)

export const useFollowPlayhead = () => useContext(FollowPlayheadContext)
