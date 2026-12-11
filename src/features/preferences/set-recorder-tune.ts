import type { SettingsStore } from '@/entities/settings'

export function setRecorderTune(store: SettingsStore, on: boolean): void {
  store.setState((state) => ({ recorder: { ...state.recorder, tune: on } }))
}
