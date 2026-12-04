import { createContext } from 'react'

export const StyleBlock = createContext<((index: number) => void) | null>(null)
