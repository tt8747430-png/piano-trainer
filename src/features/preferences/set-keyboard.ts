import type { KeyboardSettings, SettingsStore } from '@/entities/settings'

export function setKeyboard(store: SettingsStore, change: Partial<KeyboardSettings>): void {
  store.setState((state) => ({ keyboard: { ...state.keyboard, ...change } }))
}
