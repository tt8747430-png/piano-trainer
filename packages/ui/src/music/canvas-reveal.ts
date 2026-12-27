import { createContext, useContext } from 'react'

export type Revealed =
  | Element
  | { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number }

export const RevealContext = createContext<((revealed: Revealed) => void) | null>(null)

export const useCanvasReveal = () => useContext(RevealContext)

export const ShiftContext = createContext<((down: number) => void) | null>(null)

export const useCanvasShift = () => useContext(ShiftContext)

export const PinContext = createContext<((strip: HTMLElement) => () => void) | null>(null)

export const useCanvasPin = () => useContext(PinContext)

export const FollowPlayheadContext = createContext(true)

export const useFollowPlayhead = () => useContext(FollowPlayheadContext)
