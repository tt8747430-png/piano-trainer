import { createContext } from 'react'

interface Floating {
  readonly column: HTMLElement | null
  readonly bar: HTMLElement | null
  readonly placeBar: (bar: HTMLElement | null) => (() => void) | undefined
  readonly hold: () => (() => void) | undefined
}

export const FloatingContext = createContext<Floating>({
  column: null,
  bar: null,
  placeBar: () => undefined,
  hold: () => undefined,
})
