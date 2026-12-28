import { createContext, use, useRef } from 'react'
import { useFocusKept } from './use-focus-kept'

export interface PanelMemory {
  readonly hidden: readonly string[]
  hide(panels: readonly string[], hidden: boolean): void
  sizeOf(panel: string): number | undefined
  remember(panel: string, size: number): void
}

export const PanelMemoryContext = createContext<PanelMemory>({
  hidden: [],
  hide: () => undefined,
  sizeOf: () => undefined,
  remember: () => undefined,
})

export function usePanelHidden(panel: string) {
  const memory = use(PanelMemoryContext)
  const hidden = memory.hidden.includes(panel)
  const strip = useRef<HTMLButtonElement>(null)
  const hider = useRef<HTMLButtonElement>(null)
  useFocusKept(hidden, () => (hidden ? strip : hider).current)
  return { hidden, setHidden: (next: boolean) => memory.hide([panel], next), strip, hider }
}
