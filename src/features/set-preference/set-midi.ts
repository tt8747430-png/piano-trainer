import type { MidiSettings, SettingsStore } from '@/entities/settings'

export function setMidi(store: SettingsStore, change: Partial<MidiSettings>): void {
  store.setState((state) => ({ midi: { ...state.midi, ...change } }))
}
