import type { SettingsStore } from '@/entities/settings'

export function setAutoNext(store: SettingsStore, on: boolean): void {
  store.setState((state) => ({ trainer: { ...state.trainer, autoNext: on } }))
}
