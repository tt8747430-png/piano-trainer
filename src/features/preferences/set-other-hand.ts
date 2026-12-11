import type { OtherHandSettings, SettingsStore } from '@/entities/settings'

export function setOtherHand(store: SettingsStore, change: Partial<OtherHandSettings>): void {
  store.setState((state) => ({ otherHand: { ...state.otherHand, ...change } }))
}
