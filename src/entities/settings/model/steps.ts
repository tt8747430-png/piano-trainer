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

const PLAYLIST_BARS: Readonly<Record<string, string>> = {
  'swipe.folders.leading': 'swipe.playlists.leading',
  'swipe.folders.trailing': 'swipe.playlists.trailing',
}

export const playlistBarsRenamed = withGroup('bars', (bars) =>
  Object.fromEntries(Object.entries(bars).map(([key, bar]) => [PLAYLIST_BARS[key] ?? key, bar])),
)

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
} as const
