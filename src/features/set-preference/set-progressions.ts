import type { ProgressionsSettings, SettingsStore } from '@/entities/settings'

export function setProgressions(store: SettingsStore, change: Partial<ProgressionsSettings>): void {
  store.setState((state) => ({ progressions: { ...state.progressions, ...change } }))
}
