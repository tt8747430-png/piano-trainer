import { createContext, use } from 'react'

export const UpContext = createContext<() => void>(() => undefined)

export const useUp = (): (() => void) => use(UpContext)
