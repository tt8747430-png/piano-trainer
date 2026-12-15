import type { IntervalSettings, SettingsStore } from '@/entities/settings'

export function setIntervals(store: SettingsStore, change: Partial<IntervalSettings>): void {
  store.setState((state) => ({ intervals: { ...state.intervals, ...change } }))
}
