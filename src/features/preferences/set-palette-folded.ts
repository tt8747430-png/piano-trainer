import type { SettingsStore } from '@/entities/settings'

export function setPaletteFolded(store: SettingsStore, folded: boolean): void {
  store.setState({ paletteFolded: folded })
}
