import type { SettingsStore } from '@/entities/settings'

export function setPaletteNames(store: SettingsStore, names: boolean): void {
  store.setState({ paletteNames: names })
}
