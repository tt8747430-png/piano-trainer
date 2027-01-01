import {
  A4_RANGE,
  type BarAction,
  type BarSurface,
  type ChordPlayerSettings,
  type ChordsSettings,
  type ChosenKeys,
  DEFAULT_BARS,
  type DailyGoal,
  type EditorLetters,
  type EditorStartMode,
  FOLDED_MAX,
  type IntervalSettings,
  PALETTE_RECENT_MAX,
  type PlaybackSettings,
  type PracticeToggle,
  type ProgressionsSettings,
  REMEMBERED_CHORDS,
  type ScaleStaffSettings,
  type ScoreViewSettings,
  type SettingsStore,
  type Sidebar,
  type SoundSettings,
  type Theme,
  normaliseBar,
  noteNamingIn,
} from '@/entities/settings'
import type { Midi, NamingLevel } from '@piano/music'
import type { Locale } from '@piano/ui/lib'
import type { StaffId } from '@piano/music/notation'

export function notePaletteToolUsed(store: SettingsStore, tool: string): void {
  const { paletteRecent } = store.getState()
  if (paletteRecent[0] === tool) return
  store.setState({
    paletteRecent: [tool, ...paletteRecent.filter((id) => id !== tool)].slice(
      0,
      PALETTE_RECENT_MAX,
    ),
  })
}

export function notePracticeOpened(store: SettingsStore, page: string): void {
  const { practiceRecent } = store.getState()
  store.setState({
    practiceRecent: [page, ...practiceRecent.filter((id) => id !== page)].slice(0, 8),
  })
}

export function setAutoNext(store: SettingsStore, on: boolean): void {
  store.setState((state) => ({ trainer: { ...state.trainer, autoNext: on } }))
}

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

export function setChordPlayer(store: SettingsStore, change: Partial<ChordPlayerSettings>): void {
  store.setState((state) => ({ chordPlayer: { ...state.chordPlayer, ...change } }))
}

export function setChords(store: SettingsStore, change: Partial<ChordsSettings>): void {
  store.setState((state) => ({ chords: { ...state.chords, ...change } }))
}

export function setDailyGoal(store: SettingsStore, dailyGoal: DailyGoal): void {
  store.setState({ dailyGoal })
}

export function setEditorLetters(store: SettingsStore, letters: EditorLetters): void {
  store.setState({ editorLetters: letters })
}

export function setChosenKeys(
  store: SettingsStore,
  letters: EditorLetters,
  chosen: ChosenKeys,
): void {
  store.setState((state) => ({ chosenKeys: { ...state.chosenKeys, [letters]: chosen } }))
}

export function setEditorMode(store: SettingsStore, mode: EditorStartMode): void {
  store.setState({ editorMode: mode })
}

export function setErrorReports(store: SettingsStore, errorReports: boolean): void {
  store.setState({ errorReports })
}

export function setIntervals(store: SettingsStore, change: Partial<IntervalSettings>): void {
  store.setState((state) => ({ intervals: { ...state.intervals, ...change } }))
}

export function setLocale(store: SettingsStore, locale: Locale): void {
  store.setState((was) => ({
    locale,
    keyboard:
      was.keyboard.noteNaming === noteNamingIn(was.locale)
        ? { ...was.keyboard, noteNaming: noteNamingIn(locale) }
        : was.keyboard,
  }))
}

export function setPaletteCategory(store: SettingsStore, category: string): void {
  store.setState({ paletteCategory: category })
}

export function setPaletteFolded(store: SettingsStore, folded: boolean): void {
  store.setState({ paletteFolded: folded })
}

export function setPaletteNames(store: SettingsStore, names: boolean): void {
  store.setState({ paletteNames: names })
}

export function setPlayback(store: SettingsStore, change: Partial<PlaybackSettings>): void {
  store.setState((state) => ({ playback: { ...state.playback, ...change } }))
}

export function setPracticeToggle(store: SettingsStore, toggle: PracticeToggle, on: boolean): void {
  store.setState((state) => ({ practice: { ...state.practice, [toggle]: on } }))
}

export function setProgressions(store: SettingsStore, change: Partial<ProgressionsSettings>): void {
  store.setState((state) => ({ progressions: { ...state.progressions, ...change } }))
}

export function setScaleStaff(store: SettingsStore, change: Partial<ScaleStaffSettings>): void {
  store.setState((state) => ({ scaleStaff: { ...state.scaleStaff, ...change } }))
}

export function setScoreView(store: SettingsStore, change: Partial<ScoreViewSettings>): void {
  store.setState((state) => ({ scoreView: { ...state.scoreView, ...change } }))
}

export function setSectionFolded(store: SettingsStore, id: string, folded: boolean): void {
  store.setState((state) => {
    const others = state.foldedSections.filter((each) => each !== id)
    return { foldedSections: folded ? [...others, id].slice(-FOLDED_MAX) : others }
  })
}

export function setSidebar(store: SettingsStore, sidebar: Sidebar): void {
  store.setState({ sidebar })
}

export function setSound(
  store: SettingsStore,
  change: Partial<Omit<SoundSettings, 'staves'>>,
): void {
  store.setState((state) => ({ sound: { ...state.sound, ...change } }))
}

export function setStaffVolume(store: SettingsStore, staff: StaffId, percent: number): void {
  store.setState((state) => ({
    sound: { ...state.sound, staves: { ...state.sound.staves, [staff]: percent } },
  }))
}

export function setStaffPan(store: SettingsStore, staff: StaffId, pan: number): void {
  store.setState((state) => ({
    sound: { ...state.sound, pans: { ...state.sound.pans, [staff]: pan } },
  }))
}

export function setSystemTextSize(store: SettingsStore, systemTextSize: boolean): void {
  store.setState({ systemTextSize })
}

export function setTheme(store: SettingsStore, theme: Theme): void {
  store.setState({ theme })
}

const within = (value: number, { min, max }: { min: number; max: number }) =>
  Math.min(max, Math.max(min, Math.round(value)))

export function setTunerA4(store: SettingsStore, a4: number): void {
  store.setState({ tuner: { a4: within(a4, A4_RANGE) } })
}
