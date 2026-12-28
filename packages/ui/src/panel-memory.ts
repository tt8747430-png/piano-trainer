import { createContext, use } from 'react'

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
  const { hidden, hide } = use(PanelMemoryContext)
  return [hidden.includes(panel), (next: boolean) => hide([panel], next)] as const
}
