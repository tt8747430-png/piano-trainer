import { createContext } from 'react'

export const CountAgainContext = createContext<() => void>(() => undefined)
