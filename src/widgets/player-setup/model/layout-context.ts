import { createContext, useContext } from 'react'
import type { OwnLayout } from '@/shared/lib'

export const OwnLayoutContext = createContext<OwnLayout | null>(null)

export const useOwnLayout = () => useContext(OwnLayoutContext)

export const EditingViewContext = createContext(false)

export const useEditingView = () => useContext(EditingViewContext)
