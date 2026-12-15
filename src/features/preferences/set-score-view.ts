import type { ScoreViewSettings, SettingsStore } from '@/entities/settings'

export function setScoreView(store: SettingsStore, change: Partial<ScoreViewSettings>): void {
  store.setState((state) => ({ scoreView: { ...state.scoreView, ...change } }))
}
