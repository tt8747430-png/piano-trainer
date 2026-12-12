import { createContext } from 'react'

export interface CanvasZoom {
  readonly percent: number
  readonly least: boolean
  readonly most: boolean
  zoomIn(): void
  zoomOut(): void
  fitWidth(): void
  fitPage(): void
  to(ratio: number): void
}

export const CanvasScale = createContext(1)

export const CanvasZoomHost = createContext<((zoom: CanvasZoom | null) => void) | null>(null)

export const CanvasHand = createContext(false)
