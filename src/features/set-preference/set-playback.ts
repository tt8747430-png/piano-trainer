import type { PlaybackSettings, SettingsStore } from '@/entities/settings'

export function setPlayback(store: SettingsStore, change: Partial<PlaybackSettings>): void {
  store.setState((state) => ({ playback: { ...state.playback, ...change } }))
}
