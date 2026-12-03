import { createContext, useContext } from 'react'
import type { SheetView } from '@/shared/lib'

/**
 * A screen's own sheet layout, where it is not the saved one: the phone editor's, which opens on
 * Panorama each time as Flat's phone editor opens on its track view (FLAT_SETTINGS_TOOLS_FLOWS §1.2;
 * the Editor board's first view). Without one, the View's Layout is the saved one, every score's.
 */
export interface OwnLayout {
  readonly layout: SheetView
  readonly onLayout: (layout: SheetView) => void
}

export const OwnLayoutContext = createContext<OwnLayout | null>(null)

export const useOwnLayout = () => useContext(OwnLayoutContext)
