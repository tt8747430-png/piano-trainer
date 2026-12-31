import { createContext, use, useRef } from 'react'
import type { PanelPlace, PanelWindow } from './rail-panel'
import { useFocusKept } from './use-focus-kept'

export interface PanelMemory {
  readonly hidden: readonly string[]
  hide(panels: readonly string[], hidden: boolean): void
  sizeOf(panel: string): number | undefined
  remember(panel: string, size: number): void
  windowOf(panel: string): PanelPlace | undefined
  place(panel: string, window: PanelPlace): void
}

export const PanelMemoryContext = createContext<PanelMemory>({
  hidden: [],
  hide: () => undefined,
  sizeOf: () => undefined,
  remember: () => undefined,
  windowOf: () => undefined,
  place: () => undefined,
})

export const RAIL_PANEL = { panel: 'rail', start: 352, least: 280, most: 560 } as const

export function usePanelRoom({ panel, start }: { panel: string; start: number }) {
  return use(PanelMemoryContext).sizeOf(panel) ?? start
}

export const SIDE_PANEL = { panel: 'side', start: 352, least: 304, most: 560 } as const

export function usePanelWindow(panel: string, start: PanelPlace): PanelWindow {
  const { windowOf, place } = use(PanelMemoryContext)
  const { mode, at } = windowOf(panel) ?? start
  return {
    mode,
    at,
    onMode: (next) => place(panel, { mode: next, at }),
    onMove: (next) => place(panel, { mode, at: next }),
  }
}

export function usePanelHidden(panel: string, aside = false) {
  const memory = use(PanelMemoryContext)
  const hidden = aside || memory.hidden.includes(panel)
  const strip = useRef<HTMLButtonElement>(null)
  const hider = useRef<HTMLButtonElement>(null)
  useFocusKept(hidden, () => (hidden ? strip : hider).current)
  return { hidden, setHidden: (next: boolean) => memory.hide([panel], next), strip, hider }
}
