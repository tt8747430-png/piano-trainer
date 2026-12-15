import { createContext } from 'react'

export const RailPanelWidth = createContext<number | null>(null)

export const PANEL_MODES = ['left', 'right', 'bottom', 'float', 'max'] as const

export type PanelMode = (typeof PANEL_MODES)[number]

export interface PanelWindow {
  readonly mode: PanelMode
  readonly at: { readonly right: number; readonly top: number }
  readonly height: number
  onMode(mode: PanelMode): void
  onSize(size: { readonly width: number; readonly height: number }): void
  onMove(at: { readonly right: number; readonly top: number }): void
}

export const RailPanelWindow = createContext<PanelWindow | null>(null)
