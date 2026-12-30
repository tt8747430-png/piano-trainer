import type { MidiSettings, SettingsStore } from '@/entities/settings'

export function setMidi(store: SettingsStore, change: Partial<MidiSettings>): void {
  store.setState((state) => ({ midi: { ...state.midi, ...change } }))
}

export function setLatency(store: SettingsStore, device: string, ms: number | null): void {
  store.setState((state) => {
    const { [device]: _, ...others } = state.midi.latency
    return {
      midi: { ...state.midi, latency: ms === null ? others : { ...others, [device]: ms } },
    }
  })
}
