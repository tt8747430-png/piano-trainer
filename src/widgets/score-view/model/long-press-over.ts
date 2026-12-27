import { createContext } from 'react'

export const LongPressOver = createContext<() => void>(() => undefined)
