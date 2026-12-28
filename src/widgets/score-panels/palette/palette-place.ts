import { createContext, use } from 'react'
import { useTranslation } from 'react-i18next'
import { commandCaps, type CommandId, useEditorKeys } from '@/features/edit-score'

export type FreeColumns = 3 | 4 | 'words'
type WrittenLook = 'name' | 'reason' | 'named-tile'

export interface PalettePlace {
  readonly form: 'grid' | 'bar' | 'toolbar'
  readonly at: 'panel' | 'toolbar' | 'zone'
  readonly columns: FreeColumns | null
  readonly written: WrittenLook | null
  readonly typedAbove: boolean
  readonly recent: readonly string[] | null
}

const IN_THE_PANEL: PalettePlace = {
  form: 'grid',
  at: 'panel',
  columns: null,
  written: null,
  typedAbove: false,
  recent: null,
}

export const PalettePlaceContext = createContext(IN_THE_PANEL)

export const usePalettePlace = (): PalettePlace => use(PalettePlaceContext)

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
