import { isPaletteCategory, type PaletteCategory } from '@/features/edit-score'
import { selectPaletteCategory, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setPaletteCategory } from '@/features/preferences'

export function usePaletteCategory(): readonly [
  PaletteCategory,
  (category: PaletteCategory) => void,
] {
  const settings = useSettingsStoreApi()
  const saved = useSettings(selectPaletteCategory)
  const category = isPaletteCategory(saved) ? saved : 'notes'
  return [category, (next) => setPaletteCategory(settings, next)] as const
}
