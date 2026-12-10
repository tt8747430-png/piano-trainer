import { createContext, use } from 'react'
import { modifierCaps, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import { toolCaps, type Tool } from '../model/shortcuts'

export type PaletteForm = 'grid' | 'bar' | 'toolbar'

export const PaletteFormContext = createContext<PaletteForm>('grid')

export const usePaletteForm = (): PaletteForm => use(PaletteFormContext)

export const ToolbarHere = createContext(false)
export const InZone = createContext(false)

export type FreeColumns = 2 | 3 | 4

export const FreeTiles = createContext<FreeColumns | null>(null)

export const RecentTools = createContext<readonly string[] | null>(null)

export const PaletteTipSide = createContext<'top' | 'bottom' | 'right'>('top')

export function useKeyTip(label: string, tool?: Tool): string {
  const caps = modifierCaps(useShortcutsPlatform())
  return tool ? `${label} (${toolCaps(tool, caps).join(' ')})` : label
}
