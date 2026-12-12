import type { ChordsSettings, SettingsStore } from '@/entities/settings'

export function setChords(store: SettingsStore, change: Partial<ChordsSettings>): void {
  store.setState((state) => ({ chords: { ...state.chords, ...change } }))
}
