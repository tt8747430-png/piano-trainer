import { PRINTED_SIGN, SERIF_SIGN } from './faces/key-face'
import { createContext, use } from 'react'
import { useTranslation } from 'react-i18next'
import { type CommandId, useCommandCaps } from '@/features/edit-score'

export type FreeColumns = 3 | 4 | 'words'
type WrittenLook = 'name' | 'reason' | 'named-tile'

export interface PalettePlace {
  readonly form: 'grid' | 'bar' | 'toolbar'
  readonly at: 'panel' | 'zone'
  readonly columns: FreeColumns | null
  readonly written: WrittenLook | null
}

const IN_THE_PANEL: PalettePlace = {
  form: 'grid',
  at: 'panel',
  columns: null,
  written: null,
}

export const PalettePlaceContext = createContext(IN_THE_PANEL)

export const usePalettePlace = (): PalettePlace => use(PalettePlaceContext)

export function useKeyTip(label: string, command?: CommandId): string {
  const { t } = useTranslation('common')
  const capsOf = useCommandCaps()
  const caps = command ? capsOf(command) : []
  return caps.length > 0 ? t('keyTip', { label, keys: caps.join(' ') }) : label
}

export const SIGN_FACE = {
  term: PRINTED_SIGN,
  serif: SERIF_SIGN,
  sans: 'font-sans text-sm font-semibold',
  glyph: 'grid size-11 place-items-center',
} as const
