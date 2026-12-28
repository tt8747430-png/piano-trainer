import { createContext, use } from 'react'
import { useTranslation } from 'react-i18next'
import { commandCaps, type CommandId, useEditorKeys } from '@/features/edit-score'

type PaletteForm = 'grid' | 'bar' | 'toolbar'

export const PaletteFormContext = createContext<PaletteForm>('grid')

export const usePaletteForm = (): PaletteForm => use(PaletteFormContext)

export type WrittenLook = 'name' | 'reason' | 'named-tile'
export const WrittenTools = createContext<WrittenLook | undefined>(undefined)

export const ToolbarHere = createContext(false)
export const InZone = createContext(false)

export type FreeColumns = 2 | 3 | 4

export const FreeTiles = createContext<FreeColumns | null>(null)

export const TypedOnTop = createContext(false)

export const RecentTools = createContext<readonly string[] | null>(null)

export const PaletteTipSide = createContext<'top' | 'bottom' | 'right'>('top')

export function useKeyTip(label: string, command?: CommandId): string {
  const { t } = useTranslation('common')
  const keys = useEditorKeys()
  const caps = command ? commandCaps(command, keys) : []
  return caps.length > 0 ? t('keyTip', { label, keys: caps.join(' ') }) : label
}
