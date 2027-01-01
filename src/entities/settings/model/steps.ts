import { isRecord, unchangedSave } from '@/shared/lib'

type Saved = Record<string, unknown>

const withGroup =
  (group: string, change: (saved: Saved) => Saved) =>
  (saved: unknown): unknown =>
    isRecord(saved) && isRecord(saved[group]) ? { ...saved, [group]: change(saved[group]) } : saved

export const paletteFoldedInEachPlace = (saved: unknown): unknown =>
  isRecord(saved) && typeof saved.paletteFolded === 'boolean'
    ? {
        ...saved,
        paletteFolded: { beside: saved.paletteFolded, foot: saved.paletteFolded },
      }
    : saved

export const notationBecomesSheetMusic = withGroup('scoreView', ({ notation, ...view }) =>
  notation === true ? { ...view, music: 'sheet' } : view,
)

const SHEET_VIEWS_RENAMED: Readonly<Record<string, string>> = {
  pages: 'page',
  scroll: 'vertical',
  horizontal: 'panorama',
}

export const sheetViewsRenamed = withGroup('scoreView', (view) => {
  const renamed = typeof view.layout === 'string' ? SHEET_VIEWS_RENAMED[view.layout] : undefined
  return renamed === undefined ? view : { ...view, layout: renamed }
})

export const handVolumesBecomeStaves = withGroup('sound', ({ rh, lh, staves: _all, ...sound }) => ({
  ...sound,
  staves: {
    ...(rh === undefined ? {} : { treble: rh }),
    ...(lh === undefined ? {} : { bass: lh }),
  },
}))

export function countInBecomesCountdown(saved: unknown): unknown {
  if (!isRecord(saved) || !isRecord(saved.practice)) return saved
  const { countIn, ...practice } = saved.practice
  if (typeof countIn !== 'boolean') return saved
  return {
    ...saved,
    practice,
    playback: {
      ...(isRecord(saved.playback) ? saved.playback : {}),
      countdown: countIn ? 'audible' : 'none',
    },
  }
}

export function paletteFoldedOnce(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { paletteFolded, editing } = saved
  const folded = isRecord(paletteFolded)
    ? Object.values(paletteFolded).find((each) => typeof each === 'boolean')
    : paletteFolded
  const { startMode, ...kept } = isRecord(editing) ? editing : {}
  return {
    ...saved,
    ...(folded === undefined ? {} : { paletteFolded: folded }),
    ...(startMode === undefined ? {} : { editorMode: startMode }),
    ...(isRecord(editing) ? { editing: kept } : {}),
  }
}

export const countdownHeard = withGroup('playback', (playback) =>
  playback.countdown === 'visual' ? { ...playback, countdown: 'audible' } : playback,
)

export const textSizesNamed = withGroup('scoreView', (view) => {
  const { textSize } = view
  if (typeof textSize !== 'number') return view
  return {
    ...view,
    textSize: textSize <= 90 ? 'small' : textSize <= 100 ? 'medium' : 'large',
  }
})

export const verticalScrollReadAsPage = withGroup('scoreView', (view) =>
  view.layout === 'vertical' ? { ...view, layout: 'page' } : view,
)

export function hearNotesInTheView(saved: unknown): unknown {
  if (!isRecord(saved) || !isRecord(saved.editing)) return saved
  const { editing, ...rest } = saved
  const { hearNotes } = editing
  return typeof hearNotes === 'boolean' && isRecord(rest.scoreView)
    ? { ...rest, scoreView: { ...rest.scoreView, hearNotes } }
    : rest
}

export const errorReportsAdded = (saved: unknown): unknown =>
  isRecord(saved) ? { ...saved, errorReports: true } : saved

export const dailyGoalAdded = (saved: unknown): unknown =>
  isRecord(saved) ? { ...saved, dailyGoal: 10 } : saved

export const chosenKeysAdded = (saved: unknown): unknown =>
  isRecord(saved) ? { ...saved, chosenKeys: { dorico: {}, piano: {} } } : saved

export const latencyAdded = withGroup('midi', (midi) => ({ ...midi, latency: {} }))

export const transposingFoldedIntoLayouts = withGroup(
  'scoreView',
  ({ transposing: _was, ...view }) => view,
)

export const personalLibraryFoldRenamed = (saved: unknown): unknown =>
  isRecord(saved) && Array.isArray(saved.foldedSections)
    ? {
        ...saved,
        foldedSections: saved.foldedSections.map((id: unknown) =>
          id === 'learn.own' ? 'learn.personal' : id,
        ),
      }
    : saved

const RENAMED_FOLDS: Readonly<Record<string, string>> = { 'palette.measures': 'palette.bars' }

export function barsAndChordSymbolsRenamed(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { scoreView, paletteCategory, foldedSections } = saved
  const view =
    isRecord(scoreView) && 'chordNames' in scoreView
      ? (({ chordNames, ...rest }) => ({ ...rest, chordSymbols: chordNames }))(scoreView)
      : scoreView
  return {
    ...saved,
    ...(scoreView === undefined ? {} : { scoreView: view }),
    ...(paletteCategory === 'measures' ? { paletteCategory: 'bars' } : {}),
    ...(Array.isArray(foldedSections)
      ? {
          foldedSections: foldedSections.map((id: unknown) =>
            typeof id === 'string' ? (RENAMED_FOLDS[id] ?? id) : id,
          ),
        }
      : {}),
  }
}

const BARS_GROUP_BEFORE = 'measures/'

export function barsGroupFoldsRenamed(saved: unknown): unknown {
  return isRecord(saved) && Array.isArray(saved.foldedSections)
    ? {
        ...saved,
        foldedSections: saved.foldedSections.map((id: unknown) =>
          typeof id === 'string' && id.startsWith(BARS_GROUP_BEFORE)
            ? id.replace(BARS_GROUP_BEFORE, 'bars/')
            : id,
        ),
      }
    : saved
}

const PLAYLIST_BARS: Readonly<Record<string, string>> = {
  'swipe.folders.leading': 'swipe.playlists.leading',
  'swipe.folders.trailing': 'swipe.playlists.trailing',
}

export const playlistBarsRenamed = withGroup('bars', (bars) =>
  Object.fromEntries(Object.entries(bars).map(([key, bar]) => [PLAYLIST_BARS[key] ?? key, bar])),
)
const PALETTE_NAMES_AS_COMMANDS: Readonly<Record<string, string>> = {
  hundredTwentyEighth: 'score/value-hundredTwentyEighth',
  sixtyFourth: 'score/value-sixtyFourth',
  thirtySecond: 'score/value-thirtySecond',
  sixteenth: 'score/value-sixteenth',
  eighth: 'score/value-eighth',
  quarter: 'score/value-quarter',
  half: 'score/value-half',
  whole: 'score/value-whole',
  breve: 'score/value-breve',
  dot: 'score/dot',
  cycleDots: 'score/cycle-dots',
  restInput: 'score/rest-input',
  tie: 'score/tie',
  tuplet2: 'score/tuplet-2',
  tuplet3: 'score/tuplet-3',
  tuplet4: 'score/tuplet-4',
  tuplet5: 'score/tuplet-5',
  tuplet6: 'score/tuplet-6',
  tuplet7: 'score/tuplet-7',
  tuplet8: 'score/tuplet-8',
  typeTuplet: 'score/field-tuplet',
  endTuplet: 'score/end-tuplet',
  grace: 'score/grace',
  acciaccatura: 'score/acciaccatura',
  natural: 'score/accidental-natural',
  flat: 'score/accidental-flat',
  sharp: 'score/accidental-sharp',
  respell: 'score/respell',
  respellBelow: 'score/respell-below',
  courtesy: 'score/courtesy',
  accent: 'score/articulation-accent',
  staccato: 'score/articulation-staccato',
  marcato: 'score/articulation-marcato',
  stress: 'score/articulation-stress',
  staccatissimo: 'score/articulation-staccatissimo',
  tenuto: 'score/articulation-tenuto',
  portato: 'score/articulation-portato',
  unstress: 'score/articulation-unstress',
  repeat: 'score/repeat',
  scissors: 'score/scissors',
  scissorsEvery: 'score/scissors-every',
  renameChord: 'score/rename-chord',
  slur: 'score/line-slur',
  stopSlur: 'score/stop-slur',
  flip: 'score/flip',
  hide: 'score/hide',
  resetPosition: 'score/reset-position',
  cresc: 'score/line-cresc',
  dim: 'score/line-dim',
  messa: 'score/line-messa',
  stopHairpin: 'score/stop-hairpin',
  '8va': 'score/line-8va',
  '8vb': 'score/line-8vb',
  trill: 'score/trill',
  pedal: 'score/pedal',
  barAfter: 'score/bar-after',
  barEnd: 'score/bar-end',
  barDelete: 'score/bar-delete',
  removeTime: 'score/remove-time',
  newLine: 'score/system-break',
  systemBreak: 'score/system-break',
  repeatStart: 'score/repeat-start',
  repeatEnd: 'score/repeat-end',
  rehearsalMark: 'score/rehearsal-mark',
  scrubBack: 'score/scrub-back',
  scrubOn: 'score/scrub-on',
  insert: 'score/insert',
  chordInput: 'score/chord-input',
  lockDuration: 'score/lock-duration',
  forceInput: 'score/force-input',
  pitchFirst: 'score/pitch-first',
  startInput: 'score/note-input',
  insertScope: 'score/insert-scope',
  nextHere: 'score/next-here',
  previousHere: 'score/previous-here',
  bothStaves: 'score/caret-below',
  lockCaret: 'score/lock-caret',
  textSystem: 'score/text-system',
  nextVoice: 'score/next-voice',
  newVoice: 'score/new-voice',
  newSlashVoice: 'score/new-slash-voice',
  crossUp: 'score/cross-up',
  crossDown: 'score/cross-down',
  play: 'score/play',
  replay: 'score/replay',
  playFromStart: 'score/play-from-start',
  chord: 'score/field-chord',
  lyrics: 'score/field-lyrics',
  fingering: 'score/field-fingering',
  dynamic: 'score/field-dynamic',
  figures: 'score/field-figures',
  typeTempo: 'score/field-tempo',
  typeKey: 'score/field-key',
  typeTechniques: 'score/field-techniques',
  typeOrnaments: 'score/field-ornaments',
  typeRepeats: 'score/field-repeats',
  typeClef: 'score/field-clef',
  typeHolds: 'score/field-holds',
  typeBars: 'score/field-bars',
  typeMoveBy: 'score/field-moveBy',
  typeInterval: 'score/field-interval',
  typeTime: 'score/field-time',
  annotation: 'score/field-text',
  numeral: 'score/numeral',
  select: 'score/select-tool',
  addOnDrag: 'score/add-on-drag',
  accidental0: 'score/accidental-natural',
  'accidental-1': 'score/accidental-flat',
  accidental1: 'score/accidental-sharp',
  accidental2: 'score/accidental-doubleSharp',
  'accidental-2': 'score/accidental-doubleFlat',
  accidental3: 'score/accidental-tripleSharp',
  'accidental-3': 'score/accidental-tripleFlat',
  moveUp: 'score/nudge-up',
  moveDown: 'score/nudge-down',
  removeArticulations: 'score/clear-articulations',
  'ornament:trill': 'score/trill',
  'pedal:down': 'score/pedal',
  chordBrackets: 'score/chord-brackets',
  chordHide: 'score/hide-chord',
  'articulation:accent': 'score/articulation-accent',
  'articulation:staccato': 'score/articulation-staccato',
  'articulation:marcato': 'score/articulation-marcato',
  'articulation:stress': 'score/articulation-stress',
  'articulation:staccatissimo': 'score/articulation-staccatissimo',
  'articulation:tenuto': 'score/articulation-tenuto',
  'articulation:portato': 'score/articulation-portato',
  'articulation:unstress': 'score/articulation-unstress',
}

export const paletteNamesBecomeCommands = (saved: unknown): unknown =>
  isRecord(saved) && Array.isArray(saved.paletteRecent)
    ? {
        ...saved,
        paletteRecent: saved.paletteRecent.map((name: unknown) =>
          typeof name === 'string' ? (PALETTE_NAMES_AS_COMMANDS[name] ?? name) : name,
        ),
      }
    : saved

const without = (group: Record<string, unknown>, gone: readonly string[]) =>
  Object.fromEntries(Object.entries(group).filter(([key]) => !gone.includes(key)))

export function pianoViewInOnePlace(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { scoreView, chords, keyboard } = saved
  const player = isRecord(scoreView) ? scoreView : {}
  const chordPage = isRecord(chords) ? chords : {}
  const hands = chordPage.handsOnKeys ?? player.handsOnKeys
  const angle = player.angle ?? chordPage.angle
  return {
    ...saved,
    ...(isRecord(scoreView)
      ? { scoreView: without(scoreView, ['hands', 'angle', 'handsOnKeys']) }
      : {}),
    ...(isRecord(chords) ? { chords: without(chords, ['angle', 'handsOnKeys']) } : {}),
    keyboard: {
      ...(isRecord(keyboard) ? keyboard : {}),
      ...(typeof player.hands === 'boolean' ? { view: player.hands ? '3d' : '2d' } : {}),
      ...(typeof hands === 'boolean' ? { hands } : {}),
      ...(typeof angle === 'string' ? { angle } : {}),
    },
  }
}

export const SETTINGS_STEPS = {
  1: unchangedSave,
  2: unchangedSave,
  3: unchangedSave,
  4: paletteFoldedInEachPlace,
  5: unchangedSave,
  6: unchangedSave,
  7: unchangedSave,
  8: notationBecomesSheetMusic,
  9: unchangedSave,
  10: unchangedSave,
  11: unchangedSave,
  12: unchangedSave,
  13: sheetViewsRenamed,
  14: unchangedSave,
  15: unchangedSave,
  16: unchangedSave,
  17: unchangedSave,
  18: handVolumesBecomeStaves,
  19: countInBecomesCountdown,
  20: unchangedSave,
  21: unchangedSave,
  22: unchangedSave,
  23: unchangedSave,
  24: unchangedSave,
  25: unchangedSave,
  26: unchangedSave,
  27: unchangedSave,
  28: paletteFoldedOnce,
  29: unchangedSave,
  30: unchangedSave,
  31: unchangedSave,
  32: unchangedSave,
  33: unchangedSave,
  34: unchangedSave,
  35: unchangedSave,
  36: unchangedSave,
  37: unchangedSave,
  38: unchangedSave,
  39: unchangedSave,
  40: unchangedSave,
  41: unchangedSave,
  42: unchangedSave,
  43: unchangedSave,
  44: unchangedSave,
  45: unchangedSave,
  46: unchangedSave,
  47: unchangedSave,
  48: unchangedSave,
  49: unchangedSave,
  50: countdownHeard,
  51: unchangedSave,
  52: unchangedSave,
  53: unchangedSave,
  54: unchangedSave,
  55: unchangedSave,
  56: unchangedSave,
  57: unchangedSave,
  58: unchangedSave,
  59: textSizesNamed,
  60: unchangedSave,
  61: verticalScrollReadAsPage,
  62: unchangedSave,
  63: unchangedSave,
  64: unchangedSave,
  65: unchangedSave,
  66: unchangedSave,
  67: unchangedSave,
  68: hearNotesInTheView,
  69: unchangedSave,
  70: unchangedSave,
  71: unchangedSave,
  72: unchangedSave,
  73: unchangedSave,
  74: unchangedSave,
  75: unchangedSave,
  76: unchangedSave,
  77: errorReportsAdded,
  78: dailyGoalAdded,
  79: latencyAdded,
  80: transposingFoldedIntoLayouts,
  81: personalLibraryFoldRenamed,
  82: barsAndChordSymbolsRenamed,
  83: unchangedSave,
  84: unchangedSave,
  85: playlistBarsRenamed,
  86: paletteNamesBecomeCommands,
  87: pianoViewInOnePlace,
  88: barsGroupFoldsRenamed,
  89: chosenKeysAdded,
  90: unchangedSave,
  91: unchangedSave,
} as const
