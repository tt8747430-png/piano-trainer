import type { MidiSettings, SettingsStore } from '@/entities/settings'

export function setMidi(store: SettingsStore, change: Partial<MidiSettings>): void {
  store.setState((state) => ({ midi: { ...state.midi, ...change } }))
}

export function setLatency(store: SettingsStore, device: string, ms: number): void {
  store.setState((state) => ({
    midi: { ...state.midi, latency: { ...state.midi.latency, [device]: ms } },
  }))
}
