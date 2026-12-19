import { REMEMBERED_CHORDS, type SettingsStore } from '@/entities/settings'
import type { Midi, NamingLevel } from '@/shared/lib/music'

export function setChordFinder(
  store: SettingsStore,
  change: {
    readonly remember?: boolean
    readonly inKeys?: boolean
    readonly slash?: boolean
    readonly scale?: boolean
    readonly naming?: NamingLevel
  },
): void {
  store.setState((state) => ({
    chordFinder: {
      ...state.chordFinder,
      ...change,
      ...(change.remember === false ? { chords: [] } : {}),
    },
  }))
}

export function rememberChords(store: SettingsStore, chords: readonly (readonly Midi[])[]): void {
  store.setState((state) =>
    state.chordFinder.remember
      ? { chordFinder: { ...state.chordFinder, chords: chords.slice(-REMEMBERED_CHORDS) } }
      : {},
  )
}
