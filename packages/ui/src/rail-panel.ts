import { createContext, use } from 'react'

export const PANEL_MODES = ['left', 'right', 'bottom', 'float', 'max'] as const

export type PanelMode = (typeof PANEL_MODES)[number]

export interface PanelWindow {
  readonly mode: PanelMode
  readonly at: { readonly right: number; readonly top: number }
  onMode(mode: PanelMode): void
  onMove(at: { readonly right: number; readonly top: number }): void
}

interface RailHere {
  readonly value: string | null
  readonly win: PanelWindow | null
  readonly fold: (folded: boolean) => void
  readonly hidden: boolean
}

export const InRail = createContext<RailHere | null>(null)

export const useInRail = (): boolean => use(InRail) !== null
