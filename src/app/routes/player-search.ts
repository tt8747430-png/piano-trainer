import {
  isLeftFigureId,
  isPatternRef,
  isRightFigureId,
  type PatternChoice,
} from '@/entities/pattern'
import {
  CHROMATIC,
  CHROMATIC_DIRECTIONS,
  chordsParam,
  isLoopParam,
  isStavesParam,
  PRACTICE_MODES,
  PROGRESSION,
  SONG_VERSIONS,
  readChords,
} from '@/features/practice'
import {
  isArpeggioQuality,
  isChordTone,
  isFigureId,
  isFingering,
  isHanonNumber,
  isHanonRhythm,
  isOctaves,
  isTonality,
  isVoicing,
} from '@/entities/exercise'
import type {
  ChromaticSearch,
  ExerciseSearch,
  PlayerSearch,
  ProgressionSearch,
  WalkSearch,
} from '@/pages/player'
import {
  EDITOR_PANELS,
  type EditSearch,
  type EditorPanel,
  type ExampleSearch,
} from '@/pages/score-editor'
import { isOneOf, readNote, valueOr, wholeIn } from '@/shared/lib'
import { isInversion, keyParam, note, noteParam, TRANSPOSITION_RANGE } from '@/shared/lib/music'
import { SWING_FEELS, TEMPO_RANGE, type SwingFeel } from '@/shared/lib/schedule'
import type { SetupParams } from '@/widgets/player-setup'
import type { PracticeView } from '@/widgets/practice-player'
import {
  C_MAJOR_PARAM,
  isChordSize,
  isHands,
  isKeyWalk,
  isScaleKind,
  readKey,
  readNumerals,
  routeSearch,
  type Raw,
} from './read-search'

// The Player, over whatever it plays: a piece, a walk of a scale's chords, the chromatic walk, a progression.

const isPlayerPattern = (value: unknown): value is PatternChoice =>
  value === 'chart' || isPatternRef(value)
const isMode = isOneOf(PRACTICE_MODES)
const isSwingFeel: (value: unknown) => value is SwingFeel = isOneOf(SWING_FEELS)

/** How the Player goes, whatever it plays: its defaults. */
const PRACTICE_DEFAULTS: PracticeView = {
  mode: 'listen',
  speedTraining: false,
  hands: 'both',
  swing: 'straight',
}
// A piece: key, tempo, pattern and chord size default to the piece's own, so their absence is the
// default; its chords as written, not simplified (ADR 0105).
export const PLAYER_DEFAULTS: PlayerSearch = { ...PRACTICE_DEFAULTS, version: 'original' }
const isVersion = isOneOf(SONG_VERSIONS)
/** The Player's own params: how it goes, whatever it plays. */
/** The most beats of rest a loop takes before each repeat: a bar of the longest meter counted. */
const MOST_REST = 12
/** The most times a loop is played before it stops. */
const MOST_REPEATS = 99
function practiceView(raw: Raw): PracticeView {
  return {
    mode: valueOr(isMode, raw.mode, PRACTICE_DEFAULTS.mode),
    tempo: wholeIn(raw.tempo, TEMPO_RANGE.min, TEMPO_RANGE.max, undefined),
    speedTraining: raw.speedTraining === true,
    hands: valueOr(isHands, raw.hands, PRACTICE_DEFAULTS.hands),
    swing: valueOr(isSwingFeel, raw.swing, PRACTICE_DEFAULTS.swing),
    loop: isLoopParam(raw.loop) ? raw.loop : undefined,
    click: typeof raw.click === 'boolean' ? raw.click : undefined,
    keys: typeof raw.keys === 'boolean' ? raw.keys : undefined,
    rest: wholeIn(raw.rest, 1, MOST_REST, undefined),
    restSilent: raw.restSilent === true ? true : undefined,
    repeats: wholeIn(raw.repeats, 1, MOST_REPEATS, undefined),
  }
}
/** The pattern and the hands' figures a Setup chooses, whatever the Player plays. */
function figures(raw: Raw): Pick<SetupParams, 'pattern' | 'rh' | 'lh' | 'inversion' | 'nearest'> {
  return {
    pattern: isPlayerPattern(raw.pattern) ? raw.pattern : undefined,
    rh: isRightFigureId(raw.rh) ? raw.rh : undefined,
    lh: isLeftFigureId(raw.lh) ? raw.lh : undefined,
    inversion: isInversion(raw.inversion) ? raw.inversion : undefined,
    nearest: typeof raw.nearest === 'boolean' ? raw.nearest : undefined,
  }
}
const chordSize = (raw: Raw) => (isChordSize(raw.chordSize) ? raw.chordSize : undefined)
const walk = (raw: Raw) => (isKeyWalk(raw.walk) ? raw.walk : undefined)

/** A bar as printed, from 1: where the Player and the score editor open from the other (ADR 0115). */
const BAR_MAX = 9999
const bar = (raw: Raw): number | undefined => wholeIn(raw.bar, 1, BAR_MAX, undefined)

export function readPlayerSearch(raw: Raw): PlayerSearch {
  const transpose = wholeIn(raw.transpose, TRANSPOSITION_RANGE.min, TRANSPOSITION_RANGE.max, 0)
  return {
    ...practiceView(raw),
    transpose: transpose === 0 ? undefined : transpose,
    tkey: raw.tkey === false ? false : undefined,
    tchords: raw.tchords === false ? false : undefined,
    clef: raw.clef === 'treble' || raw.clef === 'bass' ? raw.clef : undefined,
    ...figures(raw),
    chordSize: chordSize(raw),
    version: valueOr(isVersion, raw.version, PLAYER_DEFAULTS.version),
    app: raw.app === true ? true : undefined,
    ver: typeof raw.ver === 'string' && /^v[1-9]\d*$/.test(raw.ver) ? raw.ver : undefined,
    bar: bar(raw),
    staves: isStavesParam(raw.staves) ? raw.staves : undefined,
    panel:
      raw.panel === 'view' || raw.panel === 'audio' || raw.panel === 'none' ? raw.panel : undefined,
  }
}
export const playerSearch = routeSearch(readPlayerSearch, PLAYER_DEFAULTS)

/** How the learner plays: what a link to the Player that names its music takes from the last time. */
const PLAYING = [
  'pattern',
  'rh',
  'lh',
  'inversion',
  'nearest',
  'tempo',
  'hands',
  'mode',
  'swing',
  'speedTraining',
] as const
/**
 * A piece's kept params (ADR 0038): how far it is moved (an offset from the key it is written in,
 * R29 T), its chord size and Simplify too (ADR 0105).
 */
export const PLAYER_KEPT: readonly (keyof PlayerSearch & string)[] = [
  'transpose',
  'tkey',
  'tchords',
  'clef',
  'chordSize',
  'version',
  'ver',
  'staves',
  'panel',
  ...PLAYING,
]

// Walk the chords: the scale, then the Player's own params.
export const WALK_DEFAULTS: WalkSearch = {
  root: noteParam(note('C')),
  kind: 'major',
  ...PRACTICE_DEFAULTS,
}
export function readWalkSearch(raw: Raw): WalkSearch {
  const kind = valueOr(isScaleKind, raw.kind, WALK_DEFAULTS.kind)
  const root = readNote(raw.root)
  return {
    root: root ? noteParam(root) : WALK_DEFAULTS.root,
    kind,
    ...practiceView(raw),
    ...figures(raw),
    chordSize: chordSize(raw),
  }
}
export const walkSearch = routeSearch(readWalkSearch, WALK_DEFAULTS)
/** Not its chord size: a link leaves it out for the walk's own. */
export const WALK_KEPT: readonly (keyof WalkSearch & string)[] = PLAYING

// The chromatic walk: the chords, root and direction, then the Player's own params.
export const CHROMATIC_DEFAULTS: ChromaticSearch = {
  chords: chordsParam(CHROMATIC.chords),
  root: noteParam(note('C')),
  direction: CHROMATIC.direction,
  ...PRACTICE_DEFAULTS,
}
const isDirection = isOneOf(CHROMATIC_DIRECTIONS)
export function readChromaticSearch(raw: Raw): ChromaticSearch {
  const chords = readChords(raw.chords)
  const root = readNote(raw.root)
  return {
    chords: chordsParam(chords),
    root: noteParam(root ?? note('C')),
    direction: valueOr(isDirection, raw.direction, CHROMATIC_DEFAULTS.direction),
    ...practiceView(raw),
    ...figures(raw),
  }
}
export const chromaticSearch = routeSearch(readChromaticSearch, CHROMATIC_DEFAULTS)
export const CHROMATIC_KEPT: readonly (keyof ChromaticSearch & string)[] = ['direction', ...PLAYING]

// A progression: its numerals and key, then the Player's own params; an unread line is its own.
const PROGRESSION_PLAYER_DEFAULTS: ProgressionSearch = {
  ...PRACTICE_DEFAULTS,
  p: PROGRESSION.numerals,
  key: C_MAJOR_PARAM,
}
export function readProgressionPlayerSearch(raw: Raw): ProgressionSearch {
  const key = readKey(raw.key)
  return {
    p: readNumerals(raw.p, PROGRESSION_PLAYER_DEFAULTS.p),
    key: key ? keyParam(key) : PROGRESSION_PLAYER_DEFAULTS.key,
    ...practiceView(raw),
    ...figures(raw),
    chordSize: chordSize(raw),
    walk: walk(raw),
  }
}
export const progressionPlayerSearch = routeSearch(
  readProgressionPlayerSearch,
  PROGRESSION_PLAYER_DEFAULTS,
)
/**
 * Not its numerals, key, chord size or walk: Progressions names them, its triads by leaving the
 * size out and the key alone by leaving the walk out.
 */
export const PROGRESSION_KEPT: readonly (keyof ProgressionSearch & string)[] = PLAYING

// An exercise: the Player's own params, its swing absent for the exercise's own, then its choices,
// each absent for the exercise's own (the page reads them against the exercise).
const EXERCISE_DEFAULTS: ExerciseSearch = {
  mode: PRACTICE_DEFAULTS.mode,
  speedTraining: false,
  hands: PRACTICE_DEFAULTS.hands,
}
const when = <T>(guard: (value: unknown) => value is T, raw: unknown): T | undefined =>
  guard(raw) ? raw : undefined
export function readExerciseSearch(raw: Raw): ExerciseSearch {
  const root = readNote(raw.root)
  const { swing: _swing, ...view } = practiceView(raw)
  return {
    ...view,
    swing: when(isSwingFeel, raw.swing),
    root: root ? noteParam(root) : undefined,
    kind: when(isScaleKind, raw.kind),
    octaves: when(isOctaves, raw.octaves),
    // Any degree of the longest scale; the exercise reads a start past its own scale's as the tonic.
    start: wholeIn(raw.start, 0, 11, undefined),
    fingering: when(isFingering, raw.fingering),
    quality: when(isArpeggioQuality, raw.quality),
    inversion: when(isInversion, raw.inversion),
    figure: when(isFigureId, raw.figure),
    voicing: when(isVoicing, raw.voicing),
    from: when(isChordTone, raw.from),
    tonality: when(isTonality, raw.tonality),
    hanon: when(isHanonNumber, raw.hanon),
    rhythm: when(isHanonRhythm, raw.rhythm),
    rhOctave: wholeIn(raw.rhOctave, 1, 7, undefined),
    lhOctave: wholeIn(raw.lhOctave, 1, 7, undefined),
    order: raw.order === 'chromatic' ? 'chromatic' : undefined,
    target: wholeIn(raw.target, TEMPO_RANGE.min, TEMPO_RANGE.max, undefined),
  }
}
export const exerciseSearch = routeSearch(readExerciseSearch, EXERCISE_DEFAULTS)
/** How the learner plays, not what: a link that names an exercise's choices leaves its own out. */
export const EXERCISE_KEPT: readonly (keyof ExerciseSearch & string)[] = [
  'tempo',
  'hands',
  'mode',
  'swing',
  'speedTraining',
]

/** The editor's rail's panel named in the URL; Notation, open at first, is said by none. */
const isEditorPanel = isOneOf(EDITOR_PANELS)
const editorPanelOf = (raw: unknown): Exclude<EditorPanel, 'notation'> | undefined =>
  isEditorPanel(raw) && raw !== 'notation' ? raw : undefined

const withPanel = (panel: Exclude<EditorPanel, 'notation'> | undefined) => (panel ? { panel } : {})

// The score editor: whether its takes' sheet is open, whether Record is pressed as it opens, the
// bar its caret opens on (its layout is a setting).
export const EDIT_DEFAULTS: EditSearch = { takes: false, record: false }
const readEditSearch = (raw: Raw): EditSearch => ({
  takes: raw.takes === true,
  record: raw.record === true,
  bar: bar(raw),
  ...(raw.credits === true ? { credits: true } : {}),
  // Which staves play and show (A40), the Player's own `staves` (A35).
  ...(isStavesParam(raw.staves) ? { staves: raw.staves } : {}),
  ...withPanel(editorPanelOf(raw.panel)),
})
export const editSearch = routeSearch(readEditSearch, EDIT_DEFAULTS)

// A lesson's example of notes on the score: its place among the lesson's, and its course.
const EXAMPLE_DEFAULTS: ExampleSearch = { n: 0 }
const readExampleSearch = (raw: Raw): ExampleSearch => ({
  n: wholeIn(raw.n, 0, 999, 0),
  ...(typeof raw.course === 'string' && raw.course !== '' ? { course: raw.course } : {}),
})
export const exampleSearch = routeSearch(readExampleSearch, EXAMPLE_DEFAULTS)
