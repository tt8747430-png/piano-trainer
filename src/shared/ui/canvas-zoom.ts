import { createContext } from 'react'

/** A page canvas's zoom, handed to the toolbar that shows it (the editor's, EditorLaptop's ZOOMG). */
export interface CanvasZoom {
  /** The zoom as a whole percent (100 the page at its actual size). */
  readonly percent: number
  readonly least: boolean
  readonly most: boolean
  zoomIn(): void
  zoomOut(): void
  /** The page at its actual size, 100 %. */
  actual(): void
}

/**
 * Where a page canvas hands its zoom (R74, EditorLaptop: − 100 % + in the toolbar under the band): with
 * a host, the canvas keeps no pill of its own; it gives null as it goes.
 */
export const CanvasZoomHost = createContext<((zoom: CanvasZoom | null) => void) | null>(null)
