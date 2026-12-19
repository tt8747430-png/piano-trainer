import type { BarAction, BarSurface, SettingsStore } from '@/entities/settings'
import { DEFAULT_BARS, normaliseBar } from '@/entities/settings'

export function setBar(
  store: SettingsStore,
  surface: BarSurface,
  actions: readonly BarAction[] | null,
): void {
  store.setState((state) => ({
    bars: {
      ...state.bars,
      [surface]: actions === null ? DEFAULT_BARS[surface] : normaliseBar(surface, actions),
    },
  }))
}
