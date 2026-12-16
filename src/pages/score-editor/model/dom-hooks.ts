import { dataHook } from '@/shared/lib'
import type { PaletteCategory } from './palette-categories'

export const DOCKED_FIELD_HOOK = dataHook('docked-field')
export const CATEGORY_HOOK = dataHook<PaletteCategory>('category')
export const CATEGORY_TAB_HOOK = dataHook<PaletteCategory>('for')
