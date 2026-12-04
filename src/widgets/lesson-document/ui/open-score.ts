import { createContext } from 'react'

export const OpenScore = createContext<((at: number) => void) | null>(null)
