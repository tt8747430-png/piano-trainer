import { createContext, useContext } from 'react'
import type { SheetView } from '@/shared/lib'

export interface OwnLayout {
  readonly layout: SheetView
  readonly onLayout: (layout: SheetView) => void
}

export const OwnLayoutContext = createContext<OwnLayout | null>(null)

export const useOwnLayout = () => useContext(OwnLayoutContext)

export const EditingViewContext = createContext(false)

export const useEditingView = () => useContext(EditingViewContext)
