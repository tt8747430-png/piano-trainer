import type { Locale } from '@piano/ui/lib'
import type {
  EditorStartMode,
  ChosenKeys,
  EditorLetters,
  ChordFinderSettings,
  ProgressionsSettings,
  IntervalSettings,
  ChordPlayerSettings,
  ChordsSettings,
  ScaleStaffSettings,
  TunerSettings,
  ScoreViewSettings,
  KeyboardSettings,
  OtherHandSettings,
  PlaybackSettings,
  MetronomeSettings,
  MidiSettings,
  PracticeToggles,
  RecorderSettings,
  SettingsState,
  Sidebar,
  SoundSettings,
  Theme,
  TrainerSettings,
  DailyGoal,
} from './types'

export const selectTheme = (state: SettingsState): Theme => state.theme
export const selectSystemTextSize = (state: SettingsState): boolean => state.systemTextSize
export const selectErrorReports = (state: SettingsState): boolean => state.errorReports
export const selectDailyGoal = (state: SettingsState): DailyGoal => state.dailyGoal
export const selectLocale = (state: SettingsState): Locale => state.locale
export const selectPractice = (state: SettingsState): PracticeToggles => state.practice
export const selectSound = (state: SettingsState): SoundSettings => state.sound
export const selectTrainer = (state: SettingsState): TrainerSettings => state.trainer
export const selectKeyboard = (state: SettingsState): KeyboardSettings => state.keyboard
export const selectRecorder = (state: SettingsState): RecorderSettings => state.recorder
export const selectSidebar = (state: SettingsState): Sidebar => state.sidebar
export const selectPaletteFolded = (state: SettingsState): boolean => state.paletteFolded
export const selectPaletteRecent = (state: SettingsState): readonly string[] => state.paletteRecent
export const selectPaletteNames = (state: SettingsState): boolean => state.paletteNames
export const selectPaletteCategory = (state: SettingsState): string | null => state.paletteCategory
export const selectEditorMode = (state: SettingsState): EditorStartMode => state.editorMode
export const selectChosenKeys = (state: SettingsState): ChosenKeys =>
  state.chosenKeys[state.editorLetters]
export const selectEditorLetters = (state: SettingsState): EditorLetters => state.editorLetters
export const selectMidi = (state: SettingsState): MidiSettings => state.midi
export const selectSectionFolded =
  (id: string) =>
  (state: SettingsState): boolean =>
    state.foldedSections.includes(id)
export const selectChordFinder = (state: SettingsState): ChordFinderSettings => state.chordFinder
export const selectScoreView = (state: SettingsState): ScoreViewSettings => state.scoreView
export const selectOtherHand = (state: SettingsState): OtherHandSettings => state.otherHand
export const selectPlayback = (state: SettingsState): PlaybackSettings => state.playback
export const selectMetronome = (state: SettingsState): MetronomeSettings => state.metronome

export const selectProgressions = (state: SettingsState): ProgressionsSettings => state.progressions
export const selectIntervals = (state: SettingsState): IntervalSettings => state.intervals
export const selectTuner = (state: SettingsState): TunerSettings => state.tuner
export const selectScaleStaff = (state: SettingsState): ScaleStaffSettings => state.scaleStaff
export const selectChordPlayer = (state: SettingsState): ChordPlayerSettings => state.chordPlayer
export const selectChords = (state: SettingsState): ChordsSettings => state.chords
