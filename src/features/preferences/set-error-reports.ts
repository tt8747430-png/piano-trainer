import type { SettingsStore } from '@/entities/settings'

export function setErrorReports(store: SettingsStore, errorReports: boolean): void {
  store.setState({ errorReports })
}
