import type { SettingsStore } from '@/entities/settings'

export function setPaletteCategory(store: SettingsStore, category: string): void {
  store.setState({ paletteCategory: category })
}
