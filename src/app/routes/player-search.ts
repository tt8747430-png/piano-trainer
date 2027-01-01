import { isOneOf } from '@piano/ui/lib'
import {
  isFlowId,
  isLayoutRef,
  isPlayerId,
  isHarmonyId,
  isVersionRef,
  SONG_VERSIONS,
} from '@/entities/piece'
import { isLeftFigureId, isPatternChoice, isRightFigureId } from '@/entities/pattern'
import {
  CHROMATIC,
  CHROMATIC_DIRECTIONS,
  chordsParam,
  isLoopParam,
  isStavesParam,
  PRACTICE_MODES,
  PROGRESSION,
  readChords,
} from '@/features/playback'
import {
  isArpeggioQuality,
  isChordTone,
  isFigureId,
  isFingering,
  isHanonNumber,
  isHanonRhythm,
  isOctaves,
  isTonality,
  isExerciseVoicing,
} from '@/entities/exercise'
import {
  familiesOf,
  familiesParam,
  FROM_MEMORY,
  LOOP_GROWTHS,
  JAM_CHORDS,
  SIGHT_READING_PIECES,
  type ChromaticSearch,
  type ExerciseSearch,
  type JamSearch,
  type MelodySearch,
  type PlayerSearch,
  type ProgressionSearch,
  type SightReadingSearch,
  type WalkSearch,
} from '@/pages/player'
import {
  EAR_BARS,
  EAR_LEVELS,
  SIGHT_READING_BARS,
  SIGHT_READING_BEATS,
  SIGHT_READING_LEVELS,
} from '@/shared/lib/exercise'
import { JAM_LENGTHS } from '@/features/jam'
import {
  EDITOR_PANELS,
  type EditSearch,
  type EditorPanel,
  type ExampleSearch,
} from '@/features/edit-score'
import { readNote, valueOr, wholeIn } from '@/shared/lib'
import { isInversion, keyParam, note, noteParam, TRANSPOSITION_RANGE } from '@piano/music'
import { SWING_FEELS, TEMPO_RANGE, type SwingFeel } from '@/shared/lib/schedule'
import type { SetupParams } from '@/widgets/player-setup'
import type { PracticeView } from '@/widgets/player'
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

const isMode = isOneOf(PRACTICE_MODES)
const isSwingFeel: (value: unknown) => value is SwingFeel = isOneOf(SWING_FEELS)

const PRACTICE_DEFAULTS: PracticeView = {
  mode: 'listen',
  speedTraining: false,
  hands: 'both',
  swing: 'straight',
}
const PLAYER_DEFAULTS: PlayerSearch = { ...PRACTICE_DEFAULTS, version: 'original' }
const isFromMemory = isOneOf(FROM_MEMORY)
const isLoopGrowth = isOneOf(LOOP_GROWTHS)
const isVersion = isOneOf(SONG_VERSIONS)
const MOST_REST = 12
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
function figures(raw: Raw): Pick<SetupParams, 'pattern' | 'rh' | 'lh' | 'inversion' | 'nearest'> {
  return {
    pattern: isPatternChoice(raw.pattern) ? raw.pattern : undefined,
    rh: isRightFigureId(raw.rh) ? raw.rh : undefined,
    lh: isLeftFigureId(raw.lh) ? raw.lh : undefined,
    inversion: isInversion(raw.inversion) ? raw.inversion : undefined,
    nearest: typeof raw.nearest === 'boolean' ? raw.nearest : undefined,
  }
}
const chordSize = (raw: Raw) => (isChordSize(raw.chordSize) ? raw.chordSize : undefined)
const walk = (raw: Raw) => (isKeyWalk(raw.walk) ? raw.walk : undefined)

const BAR_MAX = 9999
const bar = (raw: Raw): number | undefined => wholeIn(raw.bar, 1, BAR_MAX, undefined)

export function readPlayerSearch(raw: Raw): PlayerSearch {
  const transpose = wholeIn(raw.transpose, TRANSPOSITION_RANGE.min, TRANSPOSITION_RANGE.max, 0)
  const tonic = readNote(raw.tonic)
  return {
    ...practiceView(raw),
    transpose: transpose === 0 ? undefined : transpose,
    tonic: tonic ? noteParam(tonic) : undefined,
    tkey: raw.tkey === false ? false : undefined,
    tchords: raw.tchords === false ? false : undefined,
    clef: raw.clef === 'treble' || raw.clef === 'bass' ? raw.clef : undefined,
    ...figures(raw),
    chordSize: chordSize(raw),
    version: valueOr(isVersion, raw.version, PLAYER_DEFAULTS.version),
    harmony: isHarmonyId(raw.harmony) ? raw.harmony : undefined,
    app: raw.app === true ? true : undefined,
    ver: isVersionRef(raw.ver) ? raw.ver : undefined,
    bar: bar(raw),
    memory: isFromMemory(raw.memory) ? raw.memory : undefined,
    growth: isLoopGrowth(raw.growth) ? raw.growth : undefined,
    through: raw.through === true ? true : undefined,
    staves: isStavesParam(raw.staves) ? raw.staves : undefined,
    panel:
      raw.panel === 'view' || raw.panel === 'audio' || raw.panel === 'none' ? raw.panel : undefined,
    layout: isLayoutRef(raw.layout) && raw.layout !== 'score' ? raw.layout : undefined,
    beside: isLayoutRef(raw.beside) ? raw.beside : undefined,
    part: isPlayerId(raw.part) ? raw.part : undefined,
    flow: isFlowId(raw.flow) ? raw.flow : undefined,
  }
}
export const playerSearch = routeSearch(readPlayerSearch, PLAYER_DEFAULTS)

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
export const PLAYER_KEPT: readonly (keyof PlayerSearch & string)[] = [
  'transpose',
  'tonic',
  'tkey',
  'tchords',
  'clef',
  'chordSize',
  'version',
  'harmony',
  'ver',
  'staves',
  'panel',
  'layout',
  'beside',
  'part',
  'flow',
  ...PLAYING,
]

const WALK_DEFAULTS: WalkSearch = {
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
export const WALK_KEPT: readonly (keyof WalkSearch & string)[] = PLAYING

const CHROMATIC_DEFAULTS: ChromaticSearch = {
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

const SIGHT_READING_DEFAULTS: SightReadingSearch = {
  ...PRACTICE_DEFAULTS,
  mode: 'wait',
  level: 1,
  key: C_MAJOR_PARAM,
  beats: 4,
  bars: 8,
}
export function readSightReadingSearch(raw: Raw): SightReadingSearch {
  const key = readKey(raw.key)
  return {
    ...practiceView(raw),
    mode: valueOr(isMode, raw.mode, SIGHT_READING_DEFAULTS.mode),
    level: valueOr(isOneOf(SIGHT_READING_LEVELS), raw.level, SIGHT_READING_DEFAULTS.level),
    key: key ? keyParam(key) : SIGHT_READING_DEFAULTS.key,
    beats: valueOr(isOneOf(SIGHT_READING_BEATS), raw.beats, SIGHT_READING_DEFAULTS.beats),
    bars: valueOr(isOneOf(SIGHT_READING_BARS), raw.bars, SIGHT_READING_DEFAULTS.bars),
    piece: wholeIn(raw.piece, 1, SIGHT_READING_PIECES, undefined),
    cover: raw.cover === true ? true : undefined,
    hints: raw.hints === true ? true : undefined,
  }
}
export const sightReadingSearch = routeSearch(readSightReadingSearch, {
  speedTraining: PRACTICE_DEFAULTS.speedTraining,
  swing: PRACTICE_DEFAULTS.swing,
})
export const SIGHT_READING_KEPT: readonly (keyof SightReadingSearch & string)[] = [
  'level',
  'key',
  'beats',
  'bars',
  'cover',
  'hints',
  'tempo',
  'hands',
  'mode',
]

const MELODY_DEFAULTS: MelodySearch = {
  ...PRACTICE_DEFAULTS,
  mode: 'wait',
  level: 1,
  key: C_MAJOR_PARAM,
  bars: 2,
}
export function readMelodySearch(raw: Raw): MelodySearch {
  const key = readKey(raw.key)
  return {
    ...practiceView(raw),
    mode: raw.mode === 'rhythm' ? 'rhythm' : MELODY_DEFAULTS.mode,
    hands: MELODY_DEFAULTS.hands,
    level: valueOr(isOneOf(EAR_LEVELS), raw.level, MELODY_DEFAULTS.level),
    key: key ? keyParam(key) : MELODY_DEFAULTS.key,
    bars: valueOr(isOneOf(EAR_BARS), raw.bars, MELODY_DEFAULTS.bars),
    piece: wholeIn(raw.piece, 1, SIGHT_READING_PIECES, undefined),
  }
}
export const melodySearch = routeSearch(readMelodySearch, {
  mode: MELODY_DEFAULTS.mode,
  hands: MELODY_DEFAULTS.hands,
  speedTraining: MELODY_DEFAULTS.speedTraining,
  swing: MELODY_DEFAULTS.swing,
})
export const MELODY_KEPT: readonly (keyof MelodySearch & string)[] = [
  'level',
  'key',
  'bars',
  'tempo',
  'mode',
]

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
export const PROGRESSION_KEPT: readonly (keyof ProgressionSearch & string)[] = PLAYING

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
    start: wholeIn(raw.start, 0, 11, undefined),
    fingering: when(isFingering, raw.fingering),
    quality: when(isArpeggioQuality, raw.quality),
    inversion: when(isInversion, raw.inversion),
    figure: when(isFigureId, raw.figure),
    voicing: when(isExerciseVoicing, raw.voicing),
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
export const EXERCISE_KEPT: readonly (keyof ExerciseSearch & string)[] = [
  'tempo',
  'hands',
  'mode',
  'swing',
  'speedTraining',
]

const isEditorPanel = isOneOf(EDITOR_PANELS)
const editorPanelOf = (raw: unknown): Exclude<EditorPanel, 'none'> | undefined =>
  isEditorPanel(raw) && raw !== 'none' ? raw : undefined

const withPanel = (panel: Exclude<EditorPanel, 'none'> | undefined) => (panel ? { panel } : {})

const EDIT_DEFAULTS: EditSearch = { takes: false, record: false }
const readEditSearch = (raw: Raw): EditSearch => ({
  takes: raw.takes === true,
  record: raw.record === true,
  bar: bar(raw),
  ...(isFlowId(raw.flow) ? { flow: raw.flow } : {}),
  ...(raw.credits === true ? { credits: true } : {}),
  ...(isStavesParam(raw.staves) ? { staves: raw.staves } : {}),
  ...withPanel(editorPanelOf(raw.panel)),
  ...(raw.properties === true ? { properties: true } : {}),
  ...(isLayoutRef(raw.layout) && raw.layout !== 'score' ? { layout: raw.layout } : {}),
  ...(isLayoutRef(raw.beside) ? { beside: raw.beside } : {}),
  ...(isVersionRef(raw.ver) ? { ver: raw.ver } : {}),
})
export const editSearch = routeSearch(readEditSearch, EDIT_DEFAULTS)

const EXAMPLE_DEFAULTS: ExampleSearch = { n: 0 }
const readExampleSearch = (raw: Raw): ExampleSearch => ({
  n: wholeIn(raw.n, 0, 999, 0),
  ...(typeof raw.course === 'string' && raw.course !== '' ? { course: raw.course } : {}),
  ...withPanel(editorPanelOf(raw.panel)),
  ...(raw.properties === true ? { properties: true } : {}),
})
export const exampleSearch = routeSearch(readExampleSearch, EXAMPLE_DEFAULTS)

const JAM_DEFAULTS: JamSearch = {
  key: C_MAJOR_PARAM,
  chords: familiesParam(JAM_CHORDS),
  length: 16,
  tempo: 72,
}
const isJamLength = isOneOf(JAM_LENGTHS)
export function readJamSearch(raw: Raw): JamSearch {
  const key = readKey(raw.key)
  return {
    key: key ? keyParam(key) : JAM_DEFAULTS.key,
    way: raw.way === 'own' ? 'own' : undefined,
    chords:
      typeof raw.chords === 'string' ? familiesParam(familiesOf(raw.chords)) : JAM_DEFAULTS.chords,
    length: valueOr(isJamLength, raw.length, JAM_DEFAULTS.length),
    tempo: wholeIn(raw.tempo, TEMPO_RANGE.min, TEMPO_RANGE.max, JAM_DEFAULTS.tempo),
  }
}
export const jamSearch = routeSearch(readJamSearch, JAM_DEFAULTS)
export const JAM_KEPT: readonly (keyof JamSearch & string)[] = ['way', 'chords', 'length', 'tempo']
