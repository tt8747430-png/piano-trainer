import type { SettingsStore } from '@/entities/settings'

export function setSystemTextSize(store: SettingsStore, systemTextSize: boolean): void {
  store.setState({ systemTextSize })
}
