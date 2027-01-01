import { isOneOf, PHONE_SHEET_VIEWS, SHEET_VIEWS } from '@piano/ui/lib'
import { NAMING_LEVELS, KEYBOARD_SOUNDS } from '@piano/music'
import { BAR_SURFACES, DEFAULT_BARS, normaliseBar, type Bars } from './bars'
import { SETTINGS_STEPS } from './steps'
import type { StoreApi } from 'zustand/vanilla'
import { isLocale } from '@piano/ui/lib'
import { isStaffId } from '@piano/music/notation'
import { ROOMS } from '@/shared/api/audio'
import {
  createSavedStore,
  isCount,
  isRecord,
  LATENCY_MAX_MS,
  readKeyList,
  savedObject,
  type Latencies,
  type SavingOptions,
} from '@/shared/lib'
import { isInversion, MIDDLE_C_NAMES, midi, NOTE_NAMINGS, type Midi } from '@piano/music'
import {
  beatsOf,
  BPM_RANGE,
  ESPRESSIVO_LEVELS,
  isMetronomeMeter,
  RUBATO_LEVELS,
} from '@/shared/lib/schedule'
import {
  CHORD_KEYS_MAX,
  DEFAULT_CHORD_FINDER,
  DEFAULT_METRONOME,
  METRONOME_VOLUMES,
  CHORD_WINDOWS,
  SOFTEST_MAX,
  DEFAULT_MIDI,
  DEFAULT_SCORE_VIEW,
  NOTE_SIZES,
  DEFAULT_PRACTICE,
  EDITOR_START_MODES,
  EDITOR_LETTERS,
  NO_CHOSEN_KEYS,
  type ChosenKeys,
  type KeyCombo,
  DEFAULT_RECORDER,
  RECORDER_COUNT_INS,
  DEFAULT_SIDEBAR,
  DEFAULT_OTHER_HAND,
  DEFAULT_PLAYBACK,
  isFinalGap,
  DEFAULT_SOUND,
  TUNING,
  PAN,
  DEFAULT_TRAINER,
  DEFAULT_PROGRESSIONS,
  DEFAULT_CHORD_PLAYER,
  DEFAULT_CHORDS,
  isChordLabels,
  isChordRange,
  isCameraAngle,
  isPianoView,
  isSongRange,
  type ChordsSettings,
  type ChordPlayerSettings,
  isProgressionNames,
  isProgressionVoicing,
  DEVICE_NAME_MAX,
  FOLDED_MAX,
  SECTION_ID_MAX,
  REMEMBERED_CHORDS,
  defaultKeyboard,
  detectLocale,
  isPageFollow,
  isTextSize,
  isGridBars,
  isOtherHandLook,
  isCountdown,
  isSpeedStep,
  isBeatLevel,
  isMetronomeSound,
  isSubdivision,
  isTrainerBars,
  isMusicView,
  isNamedKeys,
  isSidebar,
  isTheme,
  type ChordFinderSettings,
  type ProgressionsSettings,
  type IntervalSettings,
  DEFAULT_INTERVALS,
  isIntervalOrder,
  isIntervalSpeed,
  type KeyboardSettings,
  type MetronomeSettings,
  type MidiCommands,
  type MidiSettings,
  type OtherHandSettings,
  type PlaybackSettings,
  type PracticeToggle,
  type PracticeToggles,
  type RecorderSettings,
  type ScoreViewSettings,
  type SettingsState,
  type SoundSettings,
  type TrainerSettings,
  A4_RANGE,
  DEFAULT_TUNER,
  DEFAULT_SCALE_STAFF,
  type ScaleStaffSettings,
  type TunerSettings,
  DAILY_GOALS,
} from './types'
import { SETTINGS_STORAGE_KEY, SETTINGS_VERSION } from './saved-as'

export type SettingsStore = StoreApi<SettingsState>

export function createSettingsStore({
  languages = navigator.languages,
  finePointer = matchMedia('(pointer: fine)').matches,
  ...saving
}: SavingOptions & {
  languages?: readonly string[]
  finePointer?: boolean
} = {}): SettingsStore {
  const locale = detectLocale(languages)
  return createSavedStore(
    {
      key: SETTINGS_STORAGE_KEY,
      version: SETTINGS_VERSION,
      initial: {
        theme: 'system',
        systemTextSize: true,
        locale,
        practice: DEFAULT_PRACTICE,
        sound: DEFAULT_SOUND,
        trainer: DEFAULT_TRAINER,
        keyboard: defaultKeyboard(finePointer, locale),
        recorder: DEFAULT_RECORDER,
        sidebar: DEFAULT_SIDEBAR,
        paletteFolded: true,
        paletteCategory: null,
        paletteNames: false,
        editorMode: 'replace',
        editorLetters: 'dorico',
        chosenKeys: NO_CHOSEN_KEYS,
        midi: DEFAULT_MIDI,
        chordFinder: DEFAULT_CHORD_FINDER,
        scoreView: DEFAULT_SCORE_VIEW,
        otherHand: DEFAULT_OTHER_HAND,
        playback: DEFAULT_PLAYBACK,
        metronome: DEFAULT_METRONOME,
        foldedSections: [],
        practiceRecent: [],
        paletteRecent: PALETTE_RECENT_START,
        progressions: DEFAULT_PROGRESSIONS,
        intervals: DEFAULT_INTERVALS,
        chordPlayer: DEFAULT_CHORD_PLAYER,
        chords: DEFAULT_CHORDS,
        bars: DEFAULT_BARS,
        tuner: DEFAULT_TUNER,
        scaleStaff: DEFAULT_SCALE_STAFF,
        errorReports: true,
        dailyGoal: 10,
      },
      read: sanitize,
      steps: SETTINGS_STEPS,
      recover: { discardedBelow: 77 },
    },
    saving,
  )
}

function practiceToggles(value: unknown): PracticeToggles {
  const saved = savedObject<PracticeToggles>(value)
  const kept = (toggle: PracticeToggle): boolean => {
    const was: unknown = saved[toggle]
    return typeof was === 'boolean' ? was : DEFAULT_PRACTICE[toggle]
  }
  return {
    fingerNumbers: kept('fingerNumbers'),
    namedNotes: kept('namedNotes'),
    positions: kept('positions'),
    metronome: kept('metronome'),
  }
}

const isRoom = isOneOf(ROOMS)

const isMiddleC = isOneOf(MIDDLE_C_NAMES)
const isNoteNaming = isOneOf(NOTE_NAMINGS)

const isVolume = (value: unknown): value is number => isCount(value) && value <= 100

const isPan = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= PAN.min && value <= PAN.max

function soundSettings(value: unknown): SoundSettings {
  const saved = savedObject<SoundSettings>(value)
  const staves = savedObject<Record<string, unknown>>(saved.staves)
  const pans = savedObject<Record<string, unknown>>(saved.pans)
  return {
    master: isVolume(saved.master) ? saved.master : DEFAULT_SOUND.master,
    staves: Object.fromEntries(
      Object.entries(staves).filter(
        (entry): entry is [string, number] => isStaffId(entry[0]) && isVolume(entry[1]),
      ),
    ),
    pans: Object.fromEntries(
      Object.entries(pans).filter(
        (entry): entry is [string, number] => isStaffId(entry[0]) && isPan(entry[1]),
      ),
    ),
    recording: isVolume(saved.recording) ? saved.recording : DEFAULT_SOUND.recording,
    click: isVolume(saved.click) ? saved.click : DEFAULT_SOUND.click,
    keyboard: KEYBOARD_SOUNDS.find((each) => each === saved.keyboard) ?? DEFAULT_SOUND.keyboard,
    room: isRoom(saved.room) ? saved.room : DEFAULT_SOUND.room,
    tuning: isTuning(saved.tuning) ? saved.tuning : DEFAULT_SOUND.tuning,
  }
}

const isTuning = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= TUNING.min && value <= TUNING.max

function playbackSettings(value: unknown): PlaybackSettings {
  const saved = savedObject<PlaybackSettings>(value)
  const initial = DEFAULT_PLAYBACK
  return {
    countdown: isCountdown(saved.countdown) ? saved.countdown : initial.countdown,
    speedStep: isSpeedStep(saved.speedStep) ? saved.speedStep : initial.speedStep,
    repeats: typeof saved.repeats === 'boolean' ? saved.repeats : initial.repeats,
    repeatsAfterJump:
      typeof saved.repeatsAfterJump === 'boolean'
        ? saved.repeatsAfterJump
        : initial.repeatsAfterJump,
    espressivo: isEspressivo(saved.espressivo) ? saved.espressivo : initial.espressivo,
    rubato: isRubato(saved.rubato) ? saved.rubato : initial.rubato,
    balance: typeof saved.balance === 'boolean' ? saved.balance : initial.balance,
    lowCpu: typeof saved.lowCpu === 'boolean' ? saved.lowCpu : initial.lowCpu,
    finalGap: isFinalGap(saved.finalGap) ? saved.finalGap : initial.finalGap,
  }
}

function otherHandSettings(value: unknown): OtherHandSettings {
  const saved = savedObject<OtherHandSettings>(value)
  return {
    look: isOtherHandLook(saved.look) ? saved.look : DEFAULT_OTHER_HAND.look,
  }
}

export const PALETTE_RECENT_MAX = 8
const KEY_NAME_MAX = 32
const PALETTE_RECENT_START: readonly string[] = [
  'score/value-quarter',
  'score/value-eighth',
  'score/articulation-staccato',
  'score/articulation-accent',
  'score/line-slur',
  'dynamic:mf',
  'dynamic:p',
  'score/field-chord',
]

const paletteCategory = (value: unknown): string | null =>
  typeof value === 'string' && value !== '' ? value : null

function trainerSettings(value: unknown): TrainerSettings {
  const saved = savedObject<TrainerSettings>(value)
  return {
    autoNext: typeof saved.autoNext === 'boolean' ? saved.autoNext : DEFAULT_TRAINER.autoNext,
  }
}

function recorderSettings(value: unknown): RecorderSettings {
  const saved = savedObject<RecorderSettings>(value)
  return {
    click: typeof saved.click === 'boolean' ? saved.click : DEFAULT_RECORDER.click,
    tune: typeof saved.tune === 'boolean' ? saved.tune : DEFAULT_RECORDER.tune,
    countIn: RECORDER_COUNT_INS.find((bars) => bars === saved.countIn) ?? DEFAULT_RECORDER.countIn,
  }
}

const isStartMode = isOneOf(EDITOR_START_MODES)
const isEditorLetters = isOneOf(EDITOR_LETTERS)

const isShortText = (value: unknown, most: number): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= most

function keyCombo(value: unknown): KeyCombo | null {
  const { code, cap, shift, mod, alt } = savedObject<KeyCombo>(value)
  if (!isShortText(code, KEY_NAME_MAX) || !isShortText(cap, KEY_NAME_MAX)) return null
  return {
    code,
    cap,
    ...(shift === true ? { shift } : {}),
    ...(mod === true ? { mod } : {}),
    ...(alt === true ? { alt } : {}),
  }
}

function chosenKeys(value: unknown): ChosenKeys {
  return Object.fromEntries(
    Object.entries(savedObject<ChosenKeys>(value)).flatMap(([command, saved]) => {
      const combo = keyCombo(saved)
      return saved === null || combo !== null ? [[command, combo]] : []
    }),
  )
}

function chosenKeysOfEach(value: unknown): SettingsState['chosenKeys'] {
  const saved = savedObject<SettingsState['chosenKeys']>(value)
  return { dorico: chosenKeys(saved.dorico), piano: chosenKeys(saved.piano) }
}

const isChordWindow = isOneOf(CHORD_WINDOWS)
const isEspressivo = isOneOf(ESPRESSIVO_LEVELS)
const isRubato = isOneOf(RUBATO_LEVELS)

const deviceName = (value: unknown): string | null =>
  typeof value === 'string' && value.length > 0 && value.length <= DEVICE_NAME_MAX ? value : null

function midiSettings(value: unknown): MidiSettings {
  const saved = savedObject<MidiSettings>(value)
  return {
    input: typeof saved.input === 'boolean' ? saved.input : DEFAULT_MIDI.input,
    device: deviceName(saved.device),
    sound: typeof saved.sound === 'boolean' ? saved.sound : DEFAULT_MIDI.sound,
    suspend: typeof saved.suspend === 'boolean' ? saved.suspend : DEFAULT_MIDI.suspend,
    filterControllers:
      typeof saved.filterControllers === 'boolean'
        ? saved.filterControllers
        : DEFAULT_MIDI.filterControllers,
    softest:
      typeof saved.softest === 'number' &&
      Number.isInteger(saved.softest) &&
      saved.softest >= 0 &&
      saved.softest <= SOFTEST_MAX
        ? saved.softest
        : DEFAULT_MIDI.softest,
    chordWindow: isChordWindow(saved.chordWindow) ? saved.chordWindow : DEFAULT_MIDI.chordWindow,
    commands: midiCommands(saved.commands),
    latency: latencies(saved.latency),
  }
}

const isLatency = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && Math.abs(value) <= LATENCY_MAX_MS

function latencies(value: unknown): Latencies {
  if (!isRecord(value)) return DEFAULT_MIDI.latency
  const kept: Record<string, number> = {}
  for (const [device, ms] of Object.entries(value))
    if (deviceName(device) !== null && isLatency(ms)) kept[device] = ms
  return kept
}

const isController = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 127

function midiCommands(value: unknown): MidiCommands {
  const saved = savedObject<MidiCommands>(value)
  const learned = (controller: unknown) => (isController(controller) ? controller : null)
  return {
    play: learned(saved.play),
    next: learned(saved.next),
    previous: learned(saved.previous),
    loop: learned(saved.loop),
    hearBar: learned(saved.hearBar),
    undo: learned(saved.undo),
  }
}

function rememberedChord(value: unknown): Midi[] {
  if (!Array.isArray(value) || value.length > CHORD_KEYS_MAX) return []
  return value.every((key) => typeof key === 'number') ? readKeyList(value.join('-')) : []
}

function chordFinderSettings(value: unknown): ChordFinderSettings {
  const saved = savedObject<ChordFinderSettings>(value)
  const chords: unknown = saved.chords
  return {
    remember: typeof saved.remember === 'boolean' ? saved.remember : DEFAULT_CHORD_FINDER.remember,
    inKeys: typeof saved.inKeys === 'boolean' ? saved.inKeys : DEFAULT_CHORD_FINDER.inKeys,
    slash: typeof saved.slash === 'boolean' ? saved.slash : DEFAULT_CHORD_FINDER.slash,
    scale: saved.scale === true,
    naming: NAMING_LEVELS.find((level) => level === saved.naming) ?? DEFAULT_CHORD_FINDER.naming,
    chords: Array.isArray(chords)
      ? chords
          .map(rememberedChord)
          .filter((keys) => keys.length > 0)
          .slice(-REMEMBERED_CHORDS)
      : [],
  }
}

function intervalSettings(value: unknown): IntervalSettings {
  const saved = savedObject<IntervalSettings>(value)
  return {
    order: isIntervalOrder(saved.order) ? saved.order : DEFAULT_INTERVALS.order,
    speed: isIntervalSpeed(saved.speed) ? saved.speed : DEFAULT_INTERVALS.speed,
  }
}

function progressionsSettings(value: unknown): ProgressionsSettings {
  const saved = savedObject<ProgressionsSettings>(value)
  return {
    names: isProgressionNames(saved.names) ? saved.names : DEFAULT_PROGRESSIONS.names,
    voicing: isProgressionVoicing(saved.voicing) ? saved.voicing : DEFAULT_PROGRESSIONS.voicing,
    inversion: isInversion(saved.inversion) ? saved.inversion : DEFAULT_PROGRESSIONS.inversion,
  }
}

function chordPlayerSettings(value: unknown): ChordPlayerSettings {
  const saved = savedObject<ChordPlayerSettings>(value)
  return {
    names: isProgressionNames(saved.names) ? saved.names : DEFAULT_CHORD_PLAYER.names,
    voicing: isProgressionVoicing(saved.voicing) ? saved.voicing : DEFAULT_CHORD_PLAYER.voicing,
    follow: typeof saved.follow === 'boolean' ? saved.follow : DEFAULT_CHORD_PLAYER.follow,
  }
}

function chordsSettings(value: unknown): ChordsSettings {
  const saved = savedObject<ChordsSettings>(value)
  return {
    labels: isChordLabels(saved.labels) ? saved.labels : DEFAULT_CHORDS.labels,
    range: isChordRange(saved.range) ? saved.range : DEFAULT_CHORDS.range,
    rangeFrom:
      typeof saved.rangeFrom === 'number' &&
      Number.isInteger(saved.rangeFrom) &&
      saved.rangeFrom >= 21 &&
      saved.rangeFrom <= 108
        ? midi(saved.rangeFrom)
        : DEFAULT_CHORDS.rangeFrom,
  }
}

const isSheetView = isOneOf(SHEET_VIEWS)
const isPhoneSheetView = isOneOf(PHONE_SHEET_VIEWS)
const isNoteSize = isOneOf(NOTE_SIZES)

function scoreViewSettings(value: unknown): ScoreViewSettings {
  const saved = savedObject<ScoreViewSettings>(value)
  const switched = (
    key:
      | 'chordSymbols'
      | 'lyrics'
      | 'pinned'
      | 'keys'
      | 'diagramsStrip'
      | 'lyricsStrip'
      | 'annotations'
      | 'outOfRange'
      | 'hearNotes'
      | 'hearChord'
      | 'hearFixed'
      | 'followPlayhead'
      | 'nextLine'
      | 'noteColours'
      | 'shapeNotes'
      | 'voiceColours',
  ) => (typeof saved[key] === 'boolean' ? saved[key] : DEFAULT_SCORE_VIEW[key])
  return {
    layout: isSheetView(saved.layout) ? saved.layout : DEFAULT_SCORE_VIEW.layout,
    phoneLayout: isPhoneSheetView(saved.phoneLayout)
      ? saved.phoneLayout
      : DEFAULT_SCORE_VIEW.phoneLayout,
    noteSize: isNoteSize(saved.noteSize) ? saved.noteSize : DEFAULT_SCORE_VIEW.noteSize,
    pageFollow: isPageFollow(saved.pageFollow) ? saved.pageFollow : DEFAULT_SCORE_VIEW.pageFollow,
    nextLine: switched('nextLine'),
    music: isMusicView(saved.music) ? saved.music : DEFAULT_SCORE_VIEW.music,
    diagramsStrip: switched('diagramsStrip'),
    gridBars: isGridBars(saved.gridBars) ? saved.gridBars : DEFAULT_SCORE_VIEW.gridBars,
    chordSymbols: switched('chordSymbols'),
    lyrics: switched('lyrics'),
    pinned: switched('pinned'),
    lyricsStrip: switched('lyricsStrip'),
    textSize: isTextSize(saved.textSize) ? saved.textSize : DEFAULT_SCORE_VIEW.textSize,
    annotations: switched('annotations'),
    outOfRange: switched('outOfRange'),
    hearNotes: switched('hearNotes'),
    hearChord: switched('hearChord'),
    hearFixed: switched('hearFixed'),
    followPlayhead: switched('followPlayhead'),
    noteColours: switched('noteColours'),
    shapeNotes: switched('shapeNotes'),
    voiceColours: switched('voiceColours'),
    keys: switched('keys'),
    range: isSongRange(saved.range) ? saved.range : DEFAULT_SCORE_VIEW.range,
  }
}

const isBpm = (value: unknown): value is number =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= BPM_RANGE.min &&
  value <= BPM_RANGE.max

function metronomeSettings(value: unknown): MetronomeSettings {
  const saved = savedObject<MetronomeSettings>(value)
  const trainer = savedObject<MetronomeSettings['trainer']>(saved.trainer)
  const speed = savedObject<MetronomeSettings['speed']>(saved.speed)
  const initial = DEFAULT_METRONOME
  const meter = isMetronomeMeter(saved.meter) ? saved.meter : initial.meter
  const levels =
    Array.isArray(saved.levels) && saved.levels.length > 0 && saved.levels.every(isBeatLevel)
      ? saved.levels
      : null
  const tempo = (bpm: unknown, fallback: number) => (isBpm(bpm) ? bpm : fallback)
  const count = (n: unknown, fallback: number) =>
    typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 32 ? n : fallback
  return {
    bpm: tempo(saved.bpm, initial.bpm),
    meter,
    sound: isMetronomeSound(saved.sound) ? saved.sound : initial.sound,
    levels: levels && levels.length === beatsOf(meter) ? levels : null,
    subdivision: isSubdivision(saved.subdivision) ? saved.subdivision : initial.subdivision,
    trainer: {
      on: typeof trainer.on === 'boolean' ? trainer.on : initial.trainer.on,
      play: isTrainerBars(trainer.play) ? trainer.play : initial.trainer.play,
      mute: isTrainerBars(trainer.mute) ? trainer.mute : initial.trainer.mute,
    },
    speed: {
      on: typeof speed.on === 'boolean' ? speed.on : initial.speed.on,
      from: tempo(speed.from, initial.speed.from),
      to: tempo(speed.to, initial.speed.to),
      step: count(speed.step, initial.speed.step),
      every: count(speed.every, initial.speed.every),
    },
    volume: METRONOME_VOLUMES.find((volume) => volume === saved.volume) ?? initial.volume,
    flash: typeof saved.flash === 'boolean' ? saved.flash : initial.flash,
  }
}

function foldedSections(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const ids = value.filter(
    (id): id is string => typeof id === 'string' && id.length > 0 && id.length <= SECTION_ID_MAX,
  )
  return [...new Set(ids)].slice(-FOLDED_MAX)
}

function keyboardSettings(value: unknown, current: KeyboardSettings): KeyboardSettings {
  const saved = savedObject<KeyboardSettings>(value)
  return {
    view: isPianoView(saved.view) ? saved.view : current.view,
    hands: typeof saved.hands === 'boolean' ? saved.hands : current.hands,
    angle: isCameraAngle(saved.angle) ? saved.angle : current.angle,
    namedKeys: isNamedKeys(saved.namedKeys) ? saved.namedKeys : current.namedKeys,
    typing: typeof saved.typing === 'boolean' ? saved.typing : current.typing,
    folded: typeof saved.folded === 'boolean' ? saved.folded : current.folded,
    foldedLandscape:
      typeof saved.foldedLandscape === 'boolean' ? saved.foldedLandscape : current.foldedLandscape,
    middleC: isMiddleC(saved.middleC) ? saved.middleC : current.middleC,
    noteNaming: isNoteNaming(saved.noteNaming) ? saved.noteNaming : current.noteNaming,
  }
}

function barsSettings(value: unknown): Bars {
  const saved = savedObject<Record<string, unknown>>(value)
  return Object.fromEntries(
    BAR_SURFACES.map((surface) => [surface, normaliseBar(surface, saved[surface])]),
  )
}

function sanitize(persisted: unknown, current: SettingsState): SettingsState {
  const saved = savedObject<SettingsState>(persisted)
  return {
    theme: isTheme(saved.theme) ? saved.theme : current.theme,
    systemTextSize:
      typeof saved.systemTextSize === 'boolean' ? saved.systemTextSize : current.systemTextSize,
    locale: isLocale(saved.locale) ? saved.locale : current.locale,
    practice: practiceToggles(saved.practice),
    sound: soundSettings(saved.sound),
    trainer: trainerSettings(saved.trainer),
    keyboard: keyboardSettings(saved.keyboard, current.keyboard),
    recorder: recorderSettings(saved.recorder),
    sidebar: isSidebar(saved.sidebar) ? saved.sidebar : current.sidebar,
    paletteFolded:
      typeof saved.paletteFolded === 'boolean' ? saved.paletteFolded : current.paletteFolded,
    paletteCategory: paletteCategory(saved.paletteCategory),
    paletteNames:
      typeof saved.paletteNames === 'boolean' ? saved.paletteNames : current.paletteNames,
    editorMode: isStartMode(saved.editorMode) ? saved.editorMode : current.editorMode,
    editorLetters: isEditorLetters(saved.editorLetters)
      ? saved.editorLetters
      : current.editorLetters,
    chosenKeys: chosenKeysOfEach(saved.chosenKeys),
    midi: midiSettings(saved.midi),
    chordFinder: chordFinderSettings(saved.chordFinder),
    scoreView: scoreViewSettings(saved.scoreView),
    otherHand: otherHandSettings(saved.otherHand),
    playback: playbackSettings(saved.playback),
    metronome: metronomeSettings(saved.metronome),
    foldedSections: foldedSections(saved.foldedSections),
    practiceRecent: Array.isArray(saved.practiceRecent)
      ? [
          ...new Set(saved.practiceRecent.filter((id): id is string => typeof id === 'string')),
        ].slice(0, 8)
      : [],
    paletteRecent: Array.isArray(saved.paletteRecent)
      ? [
          ...new Set(saved.paletteRecent.filter((id): id is string => typeof id === 'string')),
        ].slice(0, PALETTE_RECENT_MAX)
      : PALETTE_RECENT_START,
    progressions: progressionsSettings(saved.progressions),
    intervals: intervalSettings(saved.intervals),
    chordPlayer: chordPlayerSettings(saved.chordPlayer),
    chords: chordsSettings(saved.chords),
    bars: barsSettings(saved.bars),
    tuner: tunerSettings(saved.tuner),
    scaleStaff: scaleStaffSettings(saved.scaleStaff),
    errorReports:
      typeof saved.errorReports === 'boolean' ? saved.errorReports : current.errorReports,
    dailyGoal: DAILY_GOALS.find((goal) => goal === saved.dailyGoal) ?? current.dailyGoal,
  }
}

const wholeWithin = (value: unknown, { min, max }: { min: number; max: number }): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
    ? value
    : null

function tunerSettings(value: unknown): TunerSettings {
  const saved = savedObject<TunerSettings>(value)
  return { a4: wholeWithin(saved.a4, A4_RANGE) ?? DEFAULT_TUNER.a4 }
}

function scaleStaffSettings(value: unknown): ScaleStaffSettings {
  const saved = savedObject<ScaleStaffSettings>(value)
  const on = (key: keyof ScaleStaffSettings) =>
    typeof saved[key] === 'boolean' ? saved[key] : DEFAULT_SCALE_STAFF[key]
  return {
    tonic: on('tonic'),
    tetrachords: on('tetrachords'),
  }
}
