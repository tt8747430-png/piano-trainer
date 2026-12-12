import { createContext } from 'react'

interface Floating {
  readonly column: HTMLElement | null
}

export const FloatingContext = createContext<Floating>({ column: null })
