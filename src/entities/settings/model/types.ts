import {
  CAMERA_ANGLES,
  CHORD_LABELS,
  CHORD_RANGES,
  isOneOf,
  NAMED_KEYS,
  PIANO_VIEWS,
  PAGE_FOLLOWS,
  SONG_RANGES,
  type CameraAngle,
  type ChordLabels,
  type ChordRange,
  type PageFollow,
  type PhoneSheetView,
  type SheetView,
  type NamedKeys,
  type PianoView,
  type SongRange,
} from '@piano/ui/lib'
import type { KeyboardSound, NamingLevel } from '@piano/music'
import type { Bars } from './bars'
import { isLocale, type Locale } from '@piano/ui/lib'
import type { Inversion, MiddleCName, NoteNaming } from '@piano/music'
import { type Latencies } from '@/shared/lib'
import type { Midi } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import type { Room } from '@/shared/api/audio'
import {
  METRONOME_SOUNDS,
  SUBDIVISIONS,
  TRAINER_BARS,
  type BarTrainer,
  type BeatLevel,
  type Espressivo,
  type MetronomeMeter,
  type MetronomeSound,
  type Rubato,
  type SpeedTrainer,
  type Subdivision,
} from '@/shared/lib/schedule'

export const THEMES = ['system', 'light', 'dark'] as const
export type Theme = (typeof THEMES)[number]

export type PracticeToggle = 'fingerNumbers' | 'namedNotes' | 'positions' | 'metronome'
export type PracticeToggles = Readonly<Record<PracticeToggle, boolean>>

export interface SoundSettings {
  readonly master: number
  readonly staves: Readonly<Partial<Record<StaffId, number>>>
  readonly pans: Readonly<Partial<Record<StaffId, number>>>
  readonly recording: number
  readonly click: number
  readonly keyboard: KeyboardSound
  readonly room: Room
  readonly tuning: number
}

export const TUNING = { min: 415, max: 466, standard: 440 } as const

export const PAN = { min: -100, max: 100, step: 10 } as const

const OTHER_HAND_LOOKS = ['show', 'dim'] as const
type OtherHandLook = (typeof OTHER_HAND_LOOKS)[number]
export interface OtherHandSettings {
  readonly look: OtherHandLook
}
export const DEFAULT_OTHER_HAND: OtherHandSettings = { look: 'dim' }

const COUNTDOWNS = ['none', 'audible'] as const
type Countdown = (typeof COUNTDOWNS)[number]
export const SPEED_STEPS = [2, 5, 10] as const
type SpeedStep = (typeof SPEED_STEPS)[number]

export interface PlaybackSettings {
  readonly countdown: Countdown
  readonly speedStep: SpeedStep
  readonly repeats: boolean
  readonly repeatsAfterJump: boolean
  readonly espressivo: Espressivo
  readonly rubato: Rubato
  readonly balance: boolean
  readonly lowCpu: boolean
  readonly finalGap: number
}
export const FINAL_GAP = { min: 0, max: 10, step: 0.5 } as const
export const DEFAULT_PLAYBACK: PlaybackSettings = {
  countdown: 'audible',
  speedStep: 5,
  repeats: true,
  repeatsAfterJump: false,
  espressivo: 'espressivo',
  rubato: 'meccanico',
  balance: true,
  lowCpu: false,
  finalGap: 2,
}

export interface TrainerSettings {
  readonly autoNext: boolean
}

export interface KeyboardSettings {
  readonly view: PianoView
  readonly hands: boolean
  readonly angle: CameraAngle
  readonly namedKeys: NamedKeys
  readonly typing: boolean
  readonly folded: boolean
  readonly foldedLandscape: boolean
  readonly middleC: MiddleCName
  readonly noteNaming: NoteNaming
}

const SIDEBARS = ['open', 'collapsed'] as const
export type Sidebar = (typeof SIDEBARS)[number]

export const RECORDER_COUNT_INS = [0, 1, 2] as const
export type RecorderCountIn = (typeof RECORDER_COUNT_INS)[number]

export interface RecorderSettings {
  readonly click: boolean
  readonly tune: boolean
  readonly countIn: RecorderCountIn
}

export const EDITOR_START_MODES = ['replace', 'insert'] as const
export type EditorStartMode = (typeof EDITOR_START_MODES)[number]

export const EDITOR_LETTERS = ['dorico', 'piano'] as const
export type EditorLetters = (typeof EDITOR_LETTERS)[number]

export interface KeyCombo {
  readonly code: string
  readonly cap: string
  readonly shift?: true
  readonly mod?: true
  readonly alt?: true
}

export type ChosenKeys = Readonly<Record<string, KeyCombo | null>>

export const NO_CHOSEN_KEYS: Readonly<Record<EditorLetters, ChosenKeys>> = { dorico: {}, piano: {} }

export const SOFTEST_STEP = 4
export const SOFTEST_MAX = 64

export const CHORD_WINDOWS = ['tight', 'normal', 'loose'] as const
export type ChordWindow = (typeof CHORD_WINDOWS)[number]

export const MIDI_COMMANDS = ['play', 'next', 'previous', 'loop', 'hearBar', 'undo'] as const
export type MidiCommand = (typeof MIDI_COMMANDS)[number]
export type MidiCommands = Readonly<Record<MidiCommand, number | null>>

export const CHORD_WINDOW_MS: Readonly<Record<ChordWindow, number>> = {
  tight: 60,
  normal: 100,
  loose: 160,
}

export interface MidiSettings {
  readonly input: boolean
  readonly device: string | null
  readonly sound: boolean
  readonly suspend: boolean
  readonly filterControllers: boolean
  readonly softest: number
  readonly chordWindow: ChordWindow
  readonly commands: MidiCommands
  readonly latency: Latencies
}

export interface ChordFinderSettings {
  readonly remember: boolean
  readonly inKeys: boolean
  readonly slash: boolean
  readonly scale: boolean
  readonly naming: NamingLevel
  readonly chords: readonly (readonly Midi[])[]
}

export const FOLDED_MAX = 100
export const SECTION_ID_MAX = 64

export const REMEMBERED_CHORDS = 24
export const CHORD_KEYS_MAX = 10

const MUSIC_VIEWS = ['sheet', 'lyrics', 'diagrams', 'grid'] as const
export type MusicView = (typeof MUSIC_VIEWS)[number]

const GRID_BARS = [2, 3, 4, 8] as const
export type GridBars = (typeof GRID_BARS)[number]
export const GRID_CHOICES = {
  narrow: [2, 3],
  wide: [4, 8],
} as const satisfies Record<'narrow' | 'wide', readonly GridBars[]>

export const TEXT_SIZES = ['small', 'medium', 'large'] as const
export type TextSize = (typeof TEXT_SIZES)[number]
export const TEXT_PERCENT: Readonly<Record<TextSize, number>> = {
  small: 85,
  medium: 100,
  large: 125,
}

export const NOTE_SIZES = [70, 80, 90, 100, 115, 130, 150] as const
export type NoteSize = (typeof NOTE_SIZES)[number]

export interface ScoreViewSettings {
  readonly layout: SheetView
  readonly phoneLayout: PhoneSheetView
  readonly noteSize: NoteSize
  readonly pageFollow: PageFollow
  readonly nextLine: boolean
  readonly music: MusicView
  readonly diagramsStrip: boolean
  readonly gridBars: GridBars | null
  readonly chordSymbols: boolean
  readonly lyrics: boolean
  readonly pinned: boolean
  readonly lyricsStrip: boolean
  readonly textSize: TextSize
  readonly annotations: boolean
  readonly outOfRange: boolean
  readonly hearNotes: boolean
  readonly hearChord: boolean
  readonly hearFixed: boolean
  readonly followPlayhead: boolean
  readonly noteColours: boolean
  readonly shapeNotes: boolean
  readonly voiceColours: boolean
  readonly keys: boolean
  readonly range: SongRange
}

export const DEFAULT_SCORE_VIEW: ScoreViewSettings = {
  layout: 'page',
  phoneLayout: 'reflow',
  noteSize: 100,
  pageFollow: 'turn',
  nextLine: true,
  music: 'sheet',
  diagramsStrip: true,
  gridBars: null,
  chordSymbols: true,
  lyrics: true,
  pinned: true,
  lyricsStrip: true,
  textSize: 'medium',
  annotations: true,
  outOfRange: true,
  hearNotes: true,
  hearChord: false,
  hearFixed: false,
  followPlayhead: true,
  noteColours: false,
  shapeNotes: false,
  voiceColours: false,
  keys: true,
  range: 'song',
}

interface BarTrainerSettings extends BarTrainer {
  readonly on: boolean
}

interface SpeedTrainerSettings extends SpeedTrainer {
  readonly on: boolean
}

export interface MetronomeSettings {
  readonly bpm: number
  readonly meter: MetronomeMeter
  readonly sound: MetronomeSound
  readonly levels: readonly BeatLevel[] | null
  readonly subdivision: Subdivision
  readonly trainer: BarTrainerSettings
  readonly speed: SpeedTrainerSettings
  readonly volume: number
  readonly flash: boolean
}

export const METRONOME_VOLUMES = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const

export const DEFAULT_METRONOME: MetronomeSettings = {
  bpm: 120,
  meter: '4/4',
  sound: 'click',
  levels: null,
  subdivision: 'none',
  trainer: { on: false, play: 2, mute: 2 },
  speed: { on: false, from: 80, to: 120, step: 5, every: 4 },
  volume: 100,
  flash: false,
}

export interface SettingsState {
  theme: Theme
  systemTextSize: boolean
  locale: Locale
  practice: PracticeToggles
  sound: SoundSettings
  trainer: TrainerSettings
  keyboard: KeyboardSettings
  recorder: RecorderSettings
  sidebar: Sidebar
  paletteFolded: boolean
  paletteCategory: string | null
  paletteNames: boolean
  editorMode: EditorStartMode
  editorLetters: EditorLetters
  chosenKeys: Readonly<Record<EditorLetters, ChosenKeys>>
  midi: MidiSettings
  chordFinder: ChordFinderSettings
  scoreView: ScoreViewSettings
  otherHand: OtherHandSettings
  playback: PlaybackSettings
  metronome: MetronomeSettings
  foldedSections: readonly string[]
  practiceRecent: readonly string[]
  paletteRecent: readonly string[]
  progressions: ProgressionsSettings
  intervals: IntervalSettings
  chordPlayer: ChordPlayerSettings
  chords: ChordsSettings
  bars: Bars
  tuner: TunerSettings
  scaleStaff: ScaleStaffSettings
  errorReports: boolean
  dailyGoal: DailyGoal
}

export const DAILY_GOALS = [0, 5, 10, 15, 20, 30, 45, 60] as const

export type DailyGoal = (typeof DAILY_GOALS)[number]

export interface ScaleStaffSettings {
  readonly tonic: boolean
  readonly tetrachords: boolean
}
export const DEFAULT_SCALE_STAFF: ScaleStaffSettings = {
  tonic: false,
  tetrachords: false,
}

export const A4_RANGE = { min: 415, max: 466 } as const
export interface TunerSettings {
  readonly a4: number
}
export const DEFAULT_TUNER: TunerSettings = { a4: 440 }

export const DEFAULT_PRACTICE: PracticeToggles = {
  fingerNumbers: false,
  namedNotes: false,
  positions: false,
  metronome: false,
}

export const DEFAULT_SOUND: SoundSettings = {
  master: 100,
  staves: {},
  pans: {},
  recording: 100,
  click: 100,
  keyboard: 'piano',
  room: 'off',
  tuning: TUNING.standard,
}

export const DEFAULT_TRAINER: TrainerSettings = { autoNext: false }

export const DEFAULT_RECORDER: RecorderSettings = { click: true, tune: false, countIn: 1 }

export const DEFAULT_MIDI: MidiSettings = {
  input: true,
  device: null,
  sound: false,
  suspend: false,
  filterControllers: false,
  softest: 0,
  chordWindow: 'normal',
  commands: { play: null, next: null, previous: null, loop: null, hearBar: null, undo: null },
  latency: {},
}

export { DEVICE_NAME_MAX } from '@/shared/api/midi'

export const DEFAULT_SIDEBAR: Sidebar = 'open'

export const DEFAULT_CHORD_FINDER: ChordFinderSettings = {
  remember: false,
  inKeys: true,
  slash: true,
  scale: false,
  naming: 'advanced',
  chords: [],
}

export const PROGRESSION_NAMES = ['chords', 'numerals', 'nashville'] as const
export type ProgressionNames = (typeof PROGRESSION_NAMES)[number]
export const isProgressionNames = isOneOf(PROGRESSION_NAMES)

export const PROGRESSION_VOICINGS = ['led', 'block'] as const
type ProgressionVoicing = (typeof PROGRESSION_VOICINGS)[number]
export const isProgressionVoicing = isOneOf(PROGRESSION_VOICINGS)

export interface ProgressionsSettings {
  readonly names: ProgressionNames
  readonly voicing: ProgressionVoicing
  readonly inversion: Inversion
}

export const INTERVAL_ORDERS = ['in-order', 'shuffled'] as const
type IntervalOrder = (typeof INTERVAL_ORDERS)[number]
export const isIntervalOrder = isOneOf(INTERVAL_ORDERS)

export const INTERVAL_SPEEDS = ['slow', 'medium', 'fast'] as const
export type IntervalSpeed = (typeof INTERVAL_SPEEDS)[number]
export const isIntervalSpeed = isOneOf(INTERVAL_SPEEDS)

export interface IntervalSettings {
  readonly order: IntervalOrder
  readonly speed: IntervalSpeed
}

export const DEFAULT_INTERVALS: IntervalSettings = { order: 'in-order', speed: 'medium' }

export const DEFAULT_PROGRESSIONS: ProgressionsSettings = {
  names: 'numerals',
  voicing: 'led',
  inversion: 0,
}

export interface ChordPlayerSettings {
  readonly names: ProgressionNames
  readonly voicing: ProgressionVoicing
  readonly follow: boolean
}
export const DEFAULT_CHORD_PLAYER: ChordPlayerSettings = {
  names: 'chords',
  voicing: 'led',
  follow: false,
}

export interface ChordsSettings {
  readonly labels: ChordLabels
  readonly range: ChordRange
  readonly rangeFrom: Midi | null
}
export const DEFAULT_CHORDS: ChordsSettings = {
  labels: 'names',
  range: 'chord',
  rangeFrom: null,
}
export const isPianoView = isOneOf(PIANO_VIEWS)
export const isCameraAngle = isOneOf(CAMERA_ANGLES)
export const isChordLabels = isOneOf(CHORD_LABELS)
export const isChordRange = isOneOf(CHORD_RANGES)
export const isSongRange = isOneOf(SONG_RANGES)

export const noteNamingIn = (locale: Locale): NoteNaming =>
  locale === 'ru' ? 'syllables' : 'letters'

export const defaultKeyboard = (finePointer: boolean, locale: Locale): KeyboardSettings => ({
  view: '3d',
  hands: true,
  angle: 'seat',
  namedKeys: 'c',
  typing: finePointer,
  folded: false,
  foldedLandscape: true,
  middleC: 'C4',
  noteNaming: noteNamingIn(locale),
})

export const isTheme = isOneOf(THEMES)
export const isNamedKeys = isOneOf(NAMED_KEYS)
export const isSidebar = isOneOf(SIDEBARS)
export const isMusicView = isOneOf(MUSIC_VIEWS)
export const isPageFollow = isOneOf(PAGE_FOLLOWS)
export const isTextSize = isOneOf(TEXT_SIZES)
export const isGridBars = isOneOf(GRID_BARS)
export const isOtherHandLook = isOneOf(OTHER_HAND_LOOKS)
export const isCountdown = isOneOf(COUNTDOWNS)
export const isSpeedStep = isOneOf(SPEED_STEPS)
export const isFinalGap = (value: unknown): value is number =>
  typeof value === 'number' &&
  value >= FINAL_GAP.min &&
  value <= FINAL_GAP.max &&
  Number.isInteger(value / FINAL_GAP.step)
export const isMetronomeSound = isOneOf(METRONOME_SOUNDS)
export const isSubdivision = isOneOf(SUBDIVISIONS)
const BEAT_LEVELS = ['downbeat', 'accent', 'normal', 'silent'] as const
export const isBeatLevel = isOneOf(BEAT_LEVELS)
export const isTrainerBars = isOneOf(TRAINER_BARS)

export function detectLocale(languages: readonly string[] | undefined): Locale {
  for (const tag of languages ?? []) {
    const base = tag.toLowerCase().split('-')[0]
    if (isLocale(base)) return base
  }
  return 'en'
}
