import type { MetronomeSettings, SettingsStore } from '@/entities/settings'
import { clampBpm } from '@/shared/lib/schedule'

export function setMetronome(store: SettingsStore, change: Partial<MetronomeSettings>): void {
  store.setState((state) => ({
    metronome: {
      ...state.metronome,
      ...change,
      ...(change.bpm === undefined ? {} : { bpm: clampBpm(change.bpm) }),
      ...(change.speed === undefined
        ? {}
        : {
            speed: {
              ...change.speed,
              from: clampBpm(change.speed.from),
              to: clampBpm(change.speed.to),
            },
          }),
    },
  }))
}
