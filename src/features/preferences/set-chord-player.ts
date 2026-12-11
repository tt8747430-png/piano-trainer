import type { ChordPlayerSettings, SettingsStore } from '@/entities/settings'

export function setChordPlayer(store: SettingsStore, change: Partial<ChordPlayerSettings>): void {
  store.setState((state) => ({ chordPlayer: { ...state.chordPlayer, ...change } }))
}
