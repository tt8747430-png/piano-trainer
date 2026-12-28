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

export type FreeColumns = 3 | 4 | 'words'

export const FreeTiles = createContext<FreeColumns | null>(null)

export const TypedOnTop = createContext(false)

export const RecentTools = createContext<readonly string[] | null>(null)

export function useKeyTip(label: string, command?: CommandId): string {
  const { t } = useTranslation('common')
  const keys = useEditorKeys()
  const caps = command ? commandCaps(command, keys) : []
  return caps.length > 0 ? t('keyTip', { label, keys: caps.join(' ') }) : label
}

export const SIGN_FACE = {
  music: 'font-music text-[1.375rem]',
  term: 'font-score text-lg font-bold italic',
  serif: 'font-score text-lg font-bold',
  sans: 'font-sans text-sm font-semibold',
  glyph: 'grid size-11 place-items-center',
} as const
