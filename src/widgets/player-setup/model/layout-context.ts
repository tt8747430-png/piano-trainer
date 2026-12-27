import { createContext, useContext } from 'react'

export const EditingViewContext = createContext(false)

export const useEditingView = () => useContext(EditingViewContext)
