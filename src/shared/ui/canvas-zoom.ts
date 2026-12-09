import { createContext } from 'react'

export interface CanvasZoom {
  readonly percent: number
  readonly least: boolean
  readonly most: boolean
  zoomIn(): void
  zoomOut(): void
  actual(): void
}

export const CanvasScale = createContext(1)

export const CanvasZoomHost = createContext<((zoom: CanvasZoom | null) => void) | null>(null)
