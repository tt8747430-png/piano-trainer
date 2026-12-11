import { createContext } from 'react'

export interface Floating {
  readonly column: HTMLElement | null
}

export const FloatingContext = createContext<Floating>({ column: null })
