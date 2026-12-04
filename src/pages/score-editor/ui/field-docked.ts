import { createContext, use } from 'react'

export const FieldDocked = createContext(false)

export const useFieldDocked = (): boolean => use(FieldDocked)
