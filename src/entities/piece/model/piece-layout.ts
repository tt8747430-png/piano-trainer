import * as v from 'valibot'
import { CAPO_FRETS } from '@piano/music/arrangement'
import {
  isSingleStaff,
  isStaffId,
  oneOf,
  type Cue,
  type Moves,
  type StaffId,
  type VoiceStems,
  ACCIDENTAL_RULES,
  BEAM_GROUPINGS,
  BEAM_RESTS,
  COURTESY_RULES,
  QUARTER_TONE_SIGNS,
  type AccidentalRule,
  type CourtesyRule,
  type QuarterToneSigns,
  NOTATION_STYLE,
  LYRICS_PLACES,
  VERSE_NUMBERS,
  PEDAL_LOOKS,
  type LyricsPlace,
  type LyricsPlaces,
  type VoicePlaces,
  type VerseNumbers,
  type PedalLook,
  STAFF_NAME_FORMS,
  STAFF_NAMING,
  TUPLET_BRACKETS,
  TUPLET_NUMBERS,
  type BeamGrouping,
  type BeamRests,
  type NotationStyle,
  type TupletBracket,
  type TupletNumber,
  type StaffNaming,
  savedLayoutPages,
  savedTextStyles,
  type LayoutPages,
  type TextStyles,
  BEAM_SLANTS,
  SLUR_CURVATURES,
  CHORD_ALIGNS,
  type ChordAlign,
  ENGRAVING_RANGE,
  ENGRAVING_MEASURES,
  MULTI_REST_STYLES,
  KEY_CANCELLATIONS,
  SYNCOPATIONS,
  type Syncopations,
  type KeyCancellation,
  type MultiRestStyle,
  type BeamSlant,
  type SlurCurvature,
  BARS_PER_SYSTEM,
  type BarsPerSystem,
} from '@piano/music/notation'
import { PX_PER_MM, type PageFormat } from '@piano/ui/lib'
import { isRecord, hundredths } from '@/shared/lib'
import { list } from '@/shared/lib/schema'
import { movesSchema, savedMoves } from './offset-schema'
import {
  CHORD_PRINT,
  DIMINISHEDS,
  HALF_DIMINISHEDS,
  CHORD_ROOTS,
  MAJOR_SEVENTHS,
  MINORS,
  NOTE_VOICES,
  type ChordPrint,
  type NoteVoice,
  TEMPO_LOOKS,
  type TempoLook,
  NOTE_SPACINGS,
  SYSTEM_ROOMS,
  CAPO_PLACES,
  type CapoPlace,
} from '@piano/music'
import { textStylesSchema } from './text-styles-schema'
import { layoutPagesSchema } from './layout-pages-schema'

interface Range {
  readonly min: number
  readonly max: number
  readonly step: number
  readonly standard: number
}

export const PAGE_SIZE_GROUPS = {
  iso: ['a4', 'a3', 'a5', 'b4', 'b5', 'c4'],
  us: ['letter', 'legal', 'tabloid', 'executive', 'folio', 'statement'],
  music: ['band', 'concert', 'hymn', 'octavo', 'part', 'partSmall', 'quarto'],
} as const
const PAGE_SIZES = [
  ...PAGE_SIZE_GROUPS.iso,
  ...PAGE_SIZE_GROUPS.us,
  ...PAGE_SIZE_GROUPS.music,
] as const
type PageSize = (typeof PAGE_SIZES)[number]
const PAGE_MM: Readonly<Record<PageSize, { width: number; height: number }>> = {
  a4: { width: 210, height: 297 },
  a3: { width: 297, height: 420 },
  a5: { width: 148, height: 210 },
  b4: { width: 250, height: 353 },
  b5: { width: 176, height: 250 },
  c4: { width: 229, height: 324 },
  letter: { width: 215.9, height: 279.4 },
  legal: { width: 215.9, height: 355.6 },
  tabloid: { width: 279.4, height: 431.8 },
  executive: { width: 184.2, height: 266.7 },
  folio: { width: 215.9, height: 330.2 },
  statement: { width: 139.7, height: 215.9 },
  band: { width: 127, height: 177.8 },
  concert: { width: 228.6, height: 304.8 },
  hymn: { width: 133.4, height: 222.3 },
  octavo: { width: 171.5, height: 266.7 },
  part: { width: 254, height: 330.2 },
  partSmall: { width: 241.3, height: 317.5 },
  quarto: { width: 218.7, height: 275.5 },
}
export const ORIENTATIONS = ['portrait', 'landscape'] as const
type Orientation = (typeof ORIENTATIONS)[number]

export const MARGIN_SIDES = ['top', 'bottom', 'left', 'right'] as const
type MarginSide = (typeof MARGIN_SIDES)[number]
type PageMargins = Readonly<Record<MarginSide, number>>

export const HIDE_EMPTY = ['never', 'afterFirst', 'always'] as const
type HideEmpty = (typeof HIDE_EMPTY)[number]
export const SYSTEM_DIVIDERS = ['none', 'left', 'both'] as const
type SystemDividers = (typeof SYSTEM_DIVIDERS)[number]
export const BAR_NUMBERINGS = ['every', 'five', 'ten', 'system', 'none'] as const
type BarNumbering = (typeof BAR_NUMBERINGS)[number]
export const BAR_NUMBER_FRAMES = ['none', 'box', 'circle'] as const
type BarNumberFrame = (typeof BAR_NUMBER_FRAMES)[number]

export const INSTRUMENT_CHANGES = ['allow', 'ownStaff'] as const
const FLOW_BREAKS = ['page', 'none'] as const
type FlowBreak = (typeof FLOW_BREAKS)[number]
export const FLOW_ID = /^[a-z0-9-]{1,40}$/
type InstrumentChanges = (typeof INSTRUMENT_CHANGES)[number]
export const CHORD_PLACES = ['above', 'between'] as const
const TRANSLATED_VERSES = { min: 1, max: 6 } as const
type ChordPlace = (typeof CHORD_PLACES)[number]
const CHORDS_BETWEEN_ROOM = 4
export const CHORD_DIAGRAMS = ['none', 'above', 'list', 'both'] as const
type ChordDiagrams = (typeof CHORD_DIAGRAMS)[number]
export const LAST_SYSTEMS = ['never', 'pastHalf', 'always'] as const
type LastSystem = (typeof LAST_SYSTEMS)[number]
export const MUSIC_FONTS = ['Bravura', 'Petaluma', 'Leland'] as const
type MusicFont = (typeof MUSIC_FONTS)[number]

export const STAFF_MM: Range = { min: 5, max: 9, step: 0.1, standard: 7 }
export const MARGIN_CM: Range = { min: 0, max: 5, step: 0.1, standard: 1.5 }
export const STAFF_SPACE: Range = { min: 2, max: 16, step: 0.5, standard: 6 }
export const SYSTEM_SPACE: Range = { min: 2, max: 16, step: 0.5, standard: 10 }
export const NOTE_SPACING: Range = {
  min: NOTE_SPACINGS.from,
  max: NOTE_SPACINGS.to,
  step: 5,
  standard: 50,
}
export const SYSTEM_ROOM: Range = {
  min: SYSTEM_ROOMS.from,
  max: SYSTEM_ROOMS.to,
  step: 0.5,
  standard: 0,
}

export const PITCHES = ['concert', 'written'] as const

export const ANSWER_WAYS = ['shown', 'hidden'] as const
type AnswerWay = (typeof ANSWER_WAYS)[number]
type Pitch = (typeof PITCHES)[number]

export type LayoutKind = 'score' | 'part' | 'custom'

export interface NotationRules {
  readonly beams?: BeamGrouping
  readonly beamRests?: BeamRests
  readonly tupletNumber?: TupletNumber
  readonly tupletBracket?: TupletBracket
  readonly accidentals?: AccidentalRule
  readonly courtesy?: CourtesyRule
  readonly quarterTones?: QuarterToneSigns
  readonly voiceStems?: VoiceStems
  readonly voiceRests?: VoiceRests
  readonly syncopations?: Syncopations
  readonly stemThickness?: number
  readonly beamSlant?: BeamSlant
  readonly tieThickness?: number
  readonly slurThickness?: number
  readonly slurCurvature?: SlurCurvature
  readonly graceScale?: number
  readonly ledgerThickness?: number
  readonly ledgerLength?: number
  readonly articulationDistance?: number
  readonly dynamicsDistance?: number
  readonly hairpinThickness?: number
  readonly hairpinOpening?: number
  readonly chordDistance?: number
  readonly chordAlign?: ChordAlign
  readonly lyricsDistance?: number
  readonly verseGap?: number
  readonly extenderThickness?: number
  readonly wordGap?: number
  readonly fingeringSize?: number
  readonly multiRestStyle?: MultiRestStyle
  readonly keyCancellation?: KeyCancellation
  readonly barlineThickness?: number
  readonly endingLineThickness?: number
  readonly durationSpacing?: number
  readonly staffLineThickness?: number
  readonly bracketThickness?: number
}

export const VOICE_RESTS = ['shown', 'hidden'] as const
export type VoiceRests = (typeof VOICE_RESTS)[number]

type FullNotation = Required<Omit<NotationRules, 'voiceStems'>>

const STANDARD_NOTATION: FullNotation = {
  beams: NOTATION_STYLE.beams,
  beamRests: NOTATION_STYLE.beamRests,
  tupletNumber: NOTATION_STYLE.tupletNumber,
  tupletBracket: NOTATION_STYLE.tupletBracket,
  accidentals: NOTATION_STYLE.accidentals,
  courtesy: NOTATION_STYLE.courtesy,
  quarterTones: NOTATION_STYLE.quarterTones,
  voiceRests: 'shown',
  syncopations: 'simple',
  stemThickness: NOTATION_STYLE.stemThickness,
  beamSlant: NOTATION_STYLE.beamSlant,
  tieThickness: NOTATION_STYLE.tieThickness,
  slurThickness: NOTATION_STYLE.slurThickness,
  slurCurvature: NOTATION_STYLE.slurCurvature,
  graceScale: NOTATION_STYLE.graceScale,
  ledgerThickness: NOTATION_STYLE.ledgerThickness,
  ledgerLength: NOTATION_STYLE.ledgerLength,
  articulationDistance: NOTATION_STYLE.articulationDistance,
  dynamicsDistance: NOTATION_STYLE.dynamicsDistance,
  hairpinThickness: NOTATION_STYLE.hairpinThickness,
  hairpinOpening: NOTATION_STYLE.hairpinOpening,
  chordDistance: NOTATION_STYLE.chordDistance,
  chordAlign: NOTATION_STYLE.chordAlign,
  lyricsDistance: NOTATION_STYLE.lyricsDistance,
  verseGap: NOTATION_STYLE.verseGap,
  extenderThickness: NOTATION_STYLE.extenderThickness,
  wordGap: NOTATION_STYLE.wordGap,
  fingeringSize: NOTATION_STYLE.fingeringSize,
  multiRestStyle: NOTATION_STYLE.multiRestStyle,
  keyCancellation: NOTATION_STYLE.keyCancellation,
  barlineThickness: NOTATION_STYLE.barlineThickness,
  endingLineThickness: NOTATION_STYLE.endingLineThickness,
  durationSpacing: NOTATION_STYLE.durationSpacing,
  staffLineThickness: NOTATION_STYLE.staffLineThickness,
  bracketThickness: NOTATION_STYLE.bracketThickness,
}

export const NOTATION_RULES = [
  'beams',
  'beamRests',
  'tupletNumber',
  'tupletBracket',
  'accidentals',
  'courtesy',
  'quarterTones',
  'voiceRests',
  'syncopations',
  'stemThickness',
  'beamSlant',
  'tieThickness',
  'slurThickness',
  'slurCurvature',
  'chordAlign',
  'graceScale',
  'ledgerThickness',
  'ledgerLength',
  'articulationDistance',
  'dynamicsDistance',
  'hairpinThickness',
  'hairpinOpening',
  'chordDistance',
  'lyricsDistance',
  'verseGap',
  'extenderThickness',
  'wordGap',
  'fingeringSize',
  'multiRestStyle',
  'keyCancellation',
  'barlineThickness',
  'endingLineThickness',
  'durationSpacing',
  'staffLineThickness',
  'bracketThickness',
] as const satisfies readonly (keyof NotationRules)[]

export type CondenseGroups = readonly (readonly string[])[]

export interface LayoutPlaces {
  readonly moves?: Moves
  readonly cues?: readonly Cue[]
}

export interface LayoutFormat extends LayoutPlaces {
  readonly pageSize?: PageSize
  readonly orientation?: Orientation
  readonly margins?: PageMargins
  readonly staffSize?: number
  readonly staffSpace?: number
  readonly systemSpace?: number
  readonly systemDividers?: SystemDividers
  readonly noteSpacing?: number
  readonly barNumbers?: BarNumbering
  readonly barNumberFrame?: BarNumberFrame
  readonly lastSystem?: LastSystem
  readonly barsPerSystem?: BarsPerSystem
  readonly lyricsPlace?: LyricsPlace
  readonly lyricsPlaces?: LyricsPlaces
  readonly verseNumbers?: VerseNumbers
  readonly pedalLook?: PedalLook
  readonly pages?: LayoutPages
  readonly chordPrint?: ChordPrint
  readonly chordPlace?: ChordPlace
  readonly chordDiagrams?: ChordDiagrams
  readonly capo?: number
  readonly capoPlace?: CapoPlace
  readonly tempoLook?: TempoLook
  readonly translations?: readonly number[]
  readonly hideEmpty?: HideEmpty
  readonly instrumentChanges?: InstrumentChanges
  readonly font?: MusicFont
  readonly styles?: TextStyles
  readonly staffNames?: StaffNaming
  readonly movements?: Readonly<Record<string, LayoutPlaces>>
  readonly pitch?: Pitch
  readonly multiRests?: boolean
  readonly answers?: AnswerWay
  readonly condense?: boolean
  readonly condenseGroups?: CondenseGroups
  readonly voices?: VoicesShown
  readonly staffScales?: StaffNumbers
  readonly staffRooms?: StaffNumbers
  readonly flows?: readonly string[]
  readonly flowBreak?: FlowBreak
  readonly flowHeading?: boolean
}

const barPlace = v.pipe(v.number(), v.integer(), v.minValue(0))
const cuesSchema = list(
  v.strictObject({
    staff: v.pipe(v.string(), v.guard(isSingleStaff)),
    from: v.pipe(v.string(), v.guard(isSingleStaff)),
    first: barPlace,
    last: barPlace,
  }),
)

const placesSchema = v.strictObject({
  moves: v.optional(movesSchema),
  cues: v.optional(cuesSchema),
})

function savedPlaces(saved: Readonly<Record<string, unknown>>): LayoutPlaces {
  const moves = savedMoves(saved.moves)
  const cues = v.safeParse(cuesSchema, saved.cues)
  return {
    ...(moves ? { moves } : {}),
    ...(cues.success && cues.output.length > 0 ? { cues: cues.output } : {}),
  }
}

export type VoicesShown = Readonly<Partial<Record<StaffId, readonly NoteVoice[]>>>
type StaffNumbers = Readonly<Partial<Record<StaffId, number>>>
export const STAFF_ROOM: Range = { min: 0, max: 12, step: 0.5, standard: 0 }
export const STAFF_SCALE: Range = { min: 50, max: 100, step: 5, standard: 100 }

export type FullLayout = Required<
  Omit<
    LayoutFormat,
    | 'moves'
    | 'movements'
    | 'condense'
    | 'condenseGroups'
    | 'cues'
    | 'voices'
    | 'lyricsPlaces'
    | 'staffScales'
    | 'staffRooms'
    | 'flows'
    | 'flowBreak'
    | 'flowHeading'
  >
>

const SYSTEM_RULES = ['fit', 'breaks'] as const
const CAPO: Range = { min: CAPO_FRETS.from, max: CAPO_FRETS.to, step: 1, standard: 0 }
const BAR_COUNT: Range = { ...BARS_PER_SYSTEM, step: 1 }

const STANDARD_MARGINS: PageMargins = { top: 1.5, bottom: 1.5, left: 1.5, right: 1.5 }

const STANDARD_LAYOUT: FullLayout = {
  pageSize: 'a4',
  orientation: 'portrait',
  margins: STANDARD_MARGINS,
  staffSize: STAFF_MM.standard,
  staffSpace: STAFF_SPACE.standard,
  systemSpace: SYSTEM_SPACE.standard,
  systemDividers: 'none',
  noteSpacing: NOTE_SPACING.standard,
  barNumbers: 'system',
  barNumberFrame: 'none',
  lastSystem: 'pastHalf',
  barsPerSystem: 'fit',
  lyricsPlace: NOTATION_STYLE.lyricsPlace,
  verseNumbers: NOTATION_STYLE.verseNumbers,
  pedalLook: NOTATION_STYLE.pedalLook,
  pages: {},
  chordPrint: CHORD_PRINT,
  chordPlace: 'above',
  chordDiagrams: 'none',
  capo: 0,
  capoPlace: 'above',
  tempoLook: 'mark',
  translations: [],
  hideEmpty: 'never',
  instrumentChanges: 'allow',
  font: 'Bravura',
  styles: {},
  staffNames: STAFF_NAMING,
  pitch: 'concert',
  multiRests: false,
  answers: 'shown',
}

const PART_STAFF_MM = 7.4

const PART_DEFAULTS: Pick<FullLayout, 'pitch' | 'multiRests' | 'staffSize'> = {
  pitch: 'written',
  multiRests: true,
  staffSize: PART_STAFF_MM,
}

export const formatDrawn = (
  layout: LayoutFormat | undefined,
  kind: LayoutKind,
): LayoutFormat | undefined => (kind === 'part' ? { ...PART_DEFAULTS, ...layout } : layout)

function inRange(value: unknown, range: Range): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined
  const stepped = Math.round(value / range.step) * range.step
  return hundredths(Math.min(range.max, Math.max(range.min, stepped)))
}

const STEM_WAYS = ['up', 'down'] as const

function savedVoiceStems(saved: unknown): VoiceStems | undefined {
  if (!isRecord(saved)) return undefined
  const kept: { -readonly [V in NoteVoice]?: 'up' | 'down' } = {}
  for (const voice of NOTE_VOICES) {
    const way = oneOf(STEM_WAYS, saved[voice])
    if (way) kept[voice] = way
  }
  return Object.keys(kept).length > 0 ? kept : undefined
}

export function savedNotation(saved: unknown): NotationRules | undefined {
  if (!isRecord(saved)) return undefined
  const kept: { -readonly [K in keyof NotationRules]: NotationRules[K] } = {}
  const keep = <K extends keyof FullNotation>(key: K, value: NotationRules[K] | undefined) => {
    if (value !== undefined && value !== STANDARD_NOTATION[key]) kept[key] = value
  }
  keep('beams', oneOf(BEAM_GROUPINGS, saved.beams))
  keep('beamRests', oneOf(BEAM_RESTS, saved.beamRests))
  keep('tupletNumber', oneOf(TUPLET_NUMBERS, saved.tupletNumber))
  keep('tupletBracket', oneOf(TUPLET_BRACKETS, saved.tupletBracket))
  keep('accidentals', oneOf(ACCIDENTAL_RULES, saved.accidentals))
  keep('courtesy', oneOf(COURTESY_RULES, saved.courtesy))
  keep('quarterTones', oneOf(QUARTER_TONE_SIGNS, saved.quarterTones))
  keep('voiceRests', oneOf(VOICE_RESTS, saved.voiceRests))
  keep('syncopations', oneOf(SYNCOPATIONS, saved.syncopations))
  for (const measure of ENGRAVING_MEASURES)
    keep(measure, inRange(saved[measure], ENGRAVING_RANGE[measure]))
  keep('beamSlant', oneOf(BEAM_SLANTS, saved.beamSlant))
  keep('slurCurvature', oneOf(SLUR_CURVATURES, saved.slurCurvature))
  keep('chordAlign', oneOf(CHORD_ALIGNS, saved.chordAlign))
  keep('multiRestStyle', oneOf(MULTI_REST_STYLES, saved.multiRestStyle))
  keep('keyCancellation', oneOf(KEY_CANCELLATIONS, saved.keyCancellation))
  const stems = savedVoiceStems(saved.voiceStems)
  if (stems) kept.voiceStems = stems
  return Object.keys(kept).length > 0 ? kept : undefined
}

export const fullNotation = (rules: NotationRules | undefined): FullNotation => {
  const { voiceStems: _stems, ...set } = rules ?? {}
  return { ...STANDARD_NOTATION, ...set }
}

const PLAYER_ID = /^[a-z0-9-]{1,24}$/
export const isPlayerId = (value: unknown): value is string =>
  typeof value === 'string' && PLAYER_ID.test(value)

const GROUPS_MAX = 16

function savedVoices(saved: unknown): VoicesShown | undefined {
  if (!isRecord(saved)) return undefined
  const kept: Partial<Record<StaffId, readonly NoteVoice[]>> = {}
  for (const [staff, voices] of Object.entries(saved)) {
    if (!isStaffId(staff) || !Array.isArray(voices)) continue
    const shown = NOTE_VOICES.filter((voice) => voices.includes(voice))
    if (shown.length > 0 && shown.length < NOTE_VOICES.length) kept[staff] = shown
  }
  return Object.keys(kept).length > 0 ? kept : undefined
}

function savedLyricsPlaces(saved: unknown): LyricsPlaces | undefined {
  if (!isRecord(saved)) return undefined
  const kept: Partial<Record<StaffId, VoicePlaces>> = {}
  for (const [staff, own] of Object.entries(saved)) {
    if (!isStaffId(staff) || !isRecord(own)) continue
    const places: { -readonly [V in NoteVoice]?: LyricsPlace } = {}
    for (const voice of NOTE_VOICES) {
      const place = oneOf(LYRICS_PLACES, own[voice])
      if (place) places[voice] = place
    }
    if (Object.keys(places).length > 0) kept[staff] = places
  }
  return Object.keys(kept).length > 0 ? kept : undefined
}

function savedStaffNumbers(saved: unknown, range: Range): StaffNumbers | undefined {
  if (!isRecord(saved)) return undefined
  const kept: Partial<Record<StaffId, number>> = {}
  for (const [staff, scale] of Object.entries(saved)) {
    const sized = inRange(scale, range)
    if (isStaffId(staff) && sized !== undefined && sized !== range.standard) kept[staff] = sized
  }
  return Object.keys(kept).length > 0 ? kept : undefined
}

function savedGroups(saved: unknown): CondenseGroups | undefined {
  if (!Array.isArray(saved)) return undefined
  const seen = new Set<string>()
  const groups = saved.slice(0, GROUPS_MAX).flatMap((group) => {
    if (!Array.isArray(group)) return []
    const ids = group.filter(
      (id): id is string => isPlayerId(id) && !seen.has(id) && Boolean(seen.add(id)),
    )
    return ids.length >= 2 ? [ids] : []
  })
  return groups
}

export function savedLayout(saved: unknown, kind: LayoutKind = 'score'): LayoutFormat | undefined {
  if (!isRecord(saved)) return undefined
  const standards = fullLayout(formatDrawn(undefined, kind))
  const kept: { -readonly [K in keyof LayoutFormat]: LayoutFormat[K] } = {}
  const keep = <K extends keyof FullLayout>(key: K, value: LayoutFormat[K] | undefined) => {
    const standard = standards[key]
    if (value !== undefined && JSON.stringify(value) !== JSON.stringify(standard)) kept[key] = value
  }
  keep('pageSize', oneOf(PAGE_SIZES, saved.pageSize))
  keep('orientation', oneOf(ORIENTATIONS, saved.orientation))
  if (isRecord(saved.margins)) {
    const margins = saved.margins
    const [top, bottom, left, right] = MARGIN_SIDES.map((side) => inRange(margins[side], MARGIN_CM))
    if (top !== undefined && bottom !== undefined && left !== undefined && right !== undefined)
      keep('margins', { top, bottom, left, right })
  }
  keep('staffSize', inRange(saved.staffSize, STAFF_MM))
  keep('staffSpace', inRange(saved.staffSpace, STAFF_SPACE))
  keep('systemSpace', inRange(saved.systemSpace, SYSTEM_SPACE))
  keep('systemDividers', oneOf(SYSTEM_DIVIDERS, saved.systemDividers))
  keep('noteSpacing', inRange(saved.noteSpacing, NOTE_SPACING))
  keep('barNumbers', oneOf(BAR_NUMBERINGS, saved.barNumbers))
  keep('barNumberFrame', oneOf(BAR_NUMBER_FRAMES, saved.barNumberFrame))
  keep('lastSystem', oneOf(LAST_SYSTEMS, saved.lastSystem))
  keep(
    'barsPerSystem',
    oneOf(SYSTEM_RULES, saved.barsPerSystem) ?? inRange(saved.barsPerSystem, BAR_COUNT),
  )
  keep('lyricsPlace', oneOf(LYRICS_PLACES, saved.lyricsPlace))
  keep('verseNumbers', oneOf(VERSE_NUMBERS, saved.verseNumbers))
  keep('pedalLook', oneOf(PEDAL_LOOKS, saved.pedalLook))
  keep('pages', savedLayoutPages(saved.pages))
  keep('chordPlace', oneOf(CHORD_PLACES, saved.chordPlace))
  keep('chordDiagrams', oneOf(CHORD_DIAGRAMS, saved.chordDiagrams))
  keep('capo', saved.capo === 0 ? undefined : inRange(saved.capo, CAPO))
  keep('capoPlace', oneOf(CAPO_PLACES, saved.capoPlace))
  keep('tempoLook', oneOf(TEMPO_LOOKS, saved.tempoLook))
  if (Array.isArray(saved.translations))
    keep(
      'translations',
      [...new Set(saved.translations)]
        .filter(
          (verse): verse is number =>
            Number.isInteger(verse) &&
            verse >= TRANSLATED_VERSES.min &&
            verse <= TRANSLATED_VERSES.max,
        )
        .sort((a, b) => a - b),
    )
  if (isRecord(saved.chordPrint)) {
    const print = saved.chordPrint
    keep('chordPrint', {
      majorSeventh: oneOf(MAJOR_SEVENTHS, print.majorSeventh) ?? CHORD_PRINT.majorSeventh,
      minor: oneOf(MINORS, print.minor) ?? CHORD_PRINT.minor,
      diminished: oneOf(DIMINISHEDS, print.diminished) ?? CHORD_PRINT.diminished,
      halfDiminished: oneOf(HALF_DIMINISHEDS, print.halfDiminished) ?? CHORD_PRINT.halfDiminished,
      roots: oneOf(CHORD_ROOTS, print.roots) ?? CHORD_PRINT.roots,
    })
  }
  keep('hideEmpty', oneOf(HIDE_EMPTY, saved.hideEmpty))
  keep('instrumentChanges', oneOf(INSTRUMENT_CHANGES, saved.instrumentChanges))
  keep('font', oneOf(MUSIC_FONTS, saved.font))
  keep('styles', savedTextStyles(saved.styles))
  if (isRecord(saved.staffNames)) {
    const names = saved.staffNames
    keep('staffNames', {
      first: oneOf(STAFF_NAME_FORMS, names.first) ?? STAFF_NAMING.first,
      later: oneOf(STAFF_NAME_FORMS, names.later) ?? STAFF_NAMING.later,
    })
  }
  const places = savedPlaces(saved)
  if (places.moves) kept.moves = places.moves
  if (places.cues) kept.cues = places.cues
  const movements = Object.entries(isRecord(saved.movements) ? saved.movements : {}).flatMap(
    ([id, own]) => {
      const placed = FLOW_ID.test(id) && isRecord(own) ? savedPlaces(own) : {}
      return placed.moves || placed.cues ? [[id, placed] as const] : []
    },
  )
  if (movements.length > 0) kept.movements = Object.fromEntries(movements)
  keep('pitch', oneOf(PITCHES, saved.pitch))
  if (typeof saved.multiRests === 'boolean') keep('multiRests', saved.multiRests)
  keep('answers', oneOf(ANSWER_WAYS, saved.answers))
  if (Array.isArray(saved.flows)) {
    const flows = [...new Set(saved.flows)].filter(
      (flow): flow is string => typeof flow === 'string' && FLOW_ID.test(flow),
    )
    if (flows.length > 0) kept.flows = flows
  }
  const flowBreak = oneOf(FLOW_BREAKS, saved.flowBreak)
  if (flowBreak) kept.flowBreak = flowBreak
  if (typeof saved.flowHeading === 'boolean') kept.flowHeading = saved.flowHeading
  if (saved.condense === true) kept.condense = true
  const groups = savedGroups(saved.condenseGroups)
  if (groups) kept.condenseGroups = groups
  const voices = savedVoices(saved.voices)
  if (voices) kept.voices = voices
  const lyricsPlaces = savedLyricsPlaces(saved.lyricsPlaces)
  if (lyricsPlaces) kept.lyricsPlaces = lyricsPlaces
  const staffScales = savedStaffNumbers(saved.staffScales, STAFF_SCALE)
  if (staffScales) kept.staffScales = staffScales
  const staffRooms = savedStaffNumbers(saved.staffRooms, STAFF_ROOM)
  if (staffRooms) kept.staffRooms = staffRooms
  return Object.keys(kept).length > 0 ? kept : undefined
}

export const fullLayout = (layout: LayoutFormat | undefined): FullLayout => {
  const {
    condense: _condense,
    condenseGroups: _groups,
    cues: _cues,
    moves: _moves,
    movements: _movements,
    voices: _voices,
    lyricsPlaces: _places,
    staffScales: _scales,
    staffRooms: _rooms,
    ...format
  } = layout ?? {}
  return { ...STANDARD_LAYOUT, ...format }
}

export const staffNamingOf = (layout: LayoutFormat | undefined, named: number): StaffNaming =>
  layout?.staffNames ?? (named === 1 ? { ...STAFF_NAMING, later: 'none' } : STAFF_NAMING)

export function pageMm(layout: LayoutFormat | undefined): { width: number; height: number } {
  const { pageSize, orientation } = fullLayout(layout)
  const { width, height } = PAGE_MM[pageSize]
  return orientation === 'landscape' ? { width: height, height: width } : { width, height }
}

const PX_PER_CM = 10 * PX_PER_MM

export function pageFormat(layout: LayoutFormat | undefined): PageFormat {
  const { width, height } = pageMm(layout)
  const { top, bottom, left, right } = fullLayout(layout).margins
  return {
    width: width * PX_PER_MM,
    height: height * PX_PER_MM,
    margins: {
      top: top * PX_PER_CM,
      bottom: bottom * PX_PER_CM,
      left: left * PX_PER_CM,
      right: right * PX_PER_CM,
    },
  }
}

const STRETCH_PAST: Readonly<Record<LastSystem, number>> = { never: 1, pastHalf: 0.5, always: 0 }

export const stretchLastPast = (layout: LayoutFormat | undefined): number =>
  STRETCH_PAST[fullLayout(layout).lastSystem]

export const staffScale = (layout: LayoutFormat | undefined): number =>
  fullLayout(layout).staffSize / STAFF_MM.standard

const staffSpacesOf = (layout: LayoutFormat, rooms: StaffNumbers): StaffNumbers =>
  Object.fromEntries(
    Object.entries(rooms).map(([staff, room]) => [
      staff,
      fullLayout(layout).staffSpace + (room ?? 0),
    ]),
  )

export const notationStyleOf = (
  notation: NotationRules | undefined,
  layout: LayoutFormat | undefined,
): NotationStyle => {
  const { voiceRests: _rests, syncopations: _syncopations, ...rules } = fullNotation(notation)
  const { lyricsPlace, verseNumbers, pedalLook, translations } = fullLayout(layout)
  return {
    ...rules,
    lyricsPlace,
    verseNumbers,
    pedalLook,
    translations,
    ...(layout?.lyricsPlaces ? { lyricsPlaces: layout.lyricsPlaces } : {}),
    ...(layout?.staffScales ? { staffScales: layout.staffScales } : {}),
    ...(layout?.staffRooms ? { staffSpaces: staffSpacesOf(layout, layout.staffRooms) } : {}),
  }
}

const chordsBetween = (layout: LayoutFormat | undefined, chordsShown: boolean): boolean =>
  chordsShown && fullLayout(layout).chordPlace === 'between'

export const staffGapOf = (layout: LayoutFormat | undefined, chordsShown: boolean): number =>
  fullLayout(layout).staffSpace + (chordsBetween(layout, chordsShown) ? CHORDS_BETWEEN_ROOM : 0)

const within = (range: { readonly min: number; readonly max: number }) =>
  v.pipe(v.number(), v.minValue(range.min), v.maxValue(range.max))

export const notationRulesSchema: v.GenericSchema<unknown, NotationRules> = v.strictObject({
  beams: v.optional(v.picklist(BEAM_GROUPINGS)),
  beamRests: v.optional(v.picklist(BEAM_RESTS)),
  tupletNumber: v.optional(v.picklist(TUPLET_NUMBERS)),
  tupletBracket: v.optional(v.picklist(TUPLET_BRACKETS)),
  accidentals: v.optional(v.picklist(ACCIDENTAL_RULES)),
  courtesy: v.optional(v.picklist(COURTESY_RULES)),
  quarterTones: v.optional(v.picklist(QUARTER_TONE_SIGNS)),
  voiceRests: v.optional(v.picklist(VOICE_RESTS)),
  syncopations: v.optional(v.picklist(SYNCOPATIONS)),
  stemThickness: v.optional(within(ENGRAVING_RANGE.stemThickness)),
  beamSlant: v.optional(v.picklist(BEAM_SLANTS)),
  tieThickness: v.optional(within(ENGRAVING_RANGE.tieThickness)),
  slurThickness: v.optional(within(ENGRAVING_RANGE.slurThickness)),
  slurCurvature: v.optional(v.picklist(SLUR_CURVATURES)),
  chordAlign: v.optional(v.picklist(CHORD_ALIGNS)),
  graceScale: v.optional(within(ENGRAVING_RANGE.graceScale)),
  ledgerThickness: v.optional(within(ENGRAVING_RANGE.ledgerThickness)),
  ledgerLength: v.optional(within(ENGRAVING_RANGE.ledgerLength)),
  articulationDistance: v.optional(within(ENGRAVING_RANGE.articulationDistance)),
  dynamicsDistance: v.optional(within(ENGRAVING_RANGE.dynamicsDistance)),
  hairpinThickness: v.optional(within(ENGRAVING_RANGE.hairpinThickness)),
  hairpinOpening: v.optional(within(ENGRAVING_RANGE.hairpinOpening)),
  chordDistance: v.optional(within(ENGRAVING_RANGE.chordDistance)),
  lyricsDistance: v.optional(within(ENGRAVING_RANGE.lyricsDistance)),
  verseGap: v.optional(within(ENGRAVING_RANGE.verseGap)),
  extenderThickness: v.optional(within(ENGRAVING_RANGE.extenderThickness)),
  wordGap: v.optional(within(ENGRAVING_RANGE.wordGap)),
  fingeringSize: v.optional(within(ENGRAVING_RANGE.fingeringSize)),
  multiRestStyle: v.optional(v.picklist(MULTI_REST_STYLES)),
  keyCancellation: v.optional(v.picklist(KEY_CANCELLATIONS)),
  barlineThickness: v.optional(within(ENGRAVING_RANGE.barlineThickness)),
  endingLineThickness: v.optional(within(ENGRAVING_RANGE.endingLineThickness)),
  durationSpacing: v.optional(within(ENGRAVING_RANGE.durationSpacing)),
  staffLineThickness: v.optional(within(ENGRAVING_RANGE.staffLineThickness)),
  bracketThickness: v.optional(within(ENGRAVING_RANGE.bracketThickness)),
  voiceStems: v.optional(
    v.strictObject({
      1: v.optional(v.picklist(STEM_WAYS)),
      2: v.optional(v.picklist(STEM_WAYS)),
      3: v.optional(v.picklist(STEM_WAYS)),
      4: v.optional(v.picklist(STEM_WAYS)),
    }),
  ),
})

export const layoutFormatSchema: v.GenericSchema<unknown, LayoutFormat> = v.strictObject({
  pageSize: v.optional(v.picklist(PAGE_SIZES)),
  orientation: v.optional(v.picklist(ORIENTATIONS)),
  margins: v.optional(
    v.strictObject({
      top: within(MARGIN_CM),
      bottom: within(MARGIN_CM),
      left: within(MARGIN_CM),
      right: within(MARGIN_CM),
    }),
  ),
  staffSize: v.optional(within(STAFF_MM)),
  staffSpace: v.optional(within(STAFF_SPACE)),
  systemSpace: v.optional(within(SYSTEM_SPACE)),
  noteSpacing: v.optional(within(NOTE_SPACING)),
  systemDividers: v.optional(v.picklist(SYSTEM_DIVIDERS)),
  barNumbers: v.optional(v.picklist(BAR_NUMBERINGS)),
  barNumberFrame: v.optional(v.picklist(BAR_NUMBER_FRAMES)),
  lastSystem: v.optional(v.picklist(LAST_SYSTEMS)),
  barsPerSystem: v.optional(
    v.union([
      v.picklist(SYSTEM_RULES),
      v.pipe(
        v.number(),
        v.integer(),
        v.minValue(BARS_PER_SYSTEM.min),
        v.maxValue(BARS_PER_SYSTEM.max),
      ),
    ]),
  ),
  lyricsPlace: v.optional(v.picklist(LYRICS_PLACES)),
  lyricsPlaces: v.optional(
    v.record(
      v.pipe(v.string(), v.guard(isStaffId)),
      v.strictObject({
        1: v.optional(v.picklist(LYRICS_PLACES)),
        2: v.optional(v.picklist(LYRICS_PLACES)),
        3: v.optional(v.picklist(LYRICS_PLACES)),
        4: v.optional(v.picklist(LYRICS_PLACES)),
      }),
    ),
  ),
  verseNumbers: v.optional(v.picklist(VERSE_NUMBERS)),
  pedalLook: v.optional(v.picklist(PEDAL_LOOKS)),
  pages: v.optional(layoutPagesSchema),
  chordPrint: v.optional(
    v.strictObject({
      majorSeventh: v.picklist(MAJOR_SEVENTHS),
      minor: v.picklist(MINORS),
      diminished: v.picklist(DIMINISHEDS),
      halfDiminished: v.optional(v.picklist(HALF_DIMINISHEDS), CHORD_PRINT.halfDiminished),
      roots: v.optional(v.picklist(CHORD_ROOTS), CHORD_PRINT.roots),
    }),
  ),
  chordPlace: v.optional(v.picklist(CHORD_PLACES)),
  chordDiagrams: v.optional(v.picklist(CHORD_DIAGRAMS)),
  capo: v.optional(v.pipe(v.number(), v.integer(), within(CAPO))),
  capoPlace: v.optional(v.picklist(CAPO_PLACES)),
  tempoLook: v.optional(v.picklist(TEMPO_LOOKS)),
  translations: v.optional(list(v.pipe(v.number(), v.integer(), within(TRANSLATED_VERSES)))),
  hideEmpty: v.optional(v.picklist(HIDE_EMPTY)),
  instrumentChanges: v.optional(v.picklist(INSTRUMENT_CHANGES)),
  font: v.optional(v.picklist(MUSIC_FONTS)),
  styles: v.optional(textStylesSchema),
  staffNames: v.optional(
    v.strictObject({
      first: v.picklist(STAFF_NAME_FORMS),
      later: v.picklist(STAFF_NAME_FORMS),
    }),
  ),
  ...placesSchema.entries,
  movements: v.optional(v.record(v.pipe(v.string(), v.regex(FLOW_ID)), placesSchema)),
  pitch: v.optional(v.picklist(PITCHES)),
  flows: v.optional(v.pipe(list(v.pipe(v.string(), v.regex(FLOW_ID))), v.minLength(1))),
  flowBreak: v.optional(v.picklist(FLOW_BREAKS)),
  flowHeading: v.optional(v.boolean()),
  multiRests: v.optional(v.boolean()),
  answers: v.optional(v.picklist(ANSWER_WAYS)),
  condense: v.optional(v.boolean()),
  condenseGroups: v.optional(list(list(v.pipe(v.string(), v.guard(isPlayerId))))),
  voices: v.optional(
    v.record(v.pipe(v.string(), v.guard(isStaffId)), list(v.picklist(NOTE_VOICES))),
  ),
  staffScales: v.optional(
    v.record(
      v.pipe(v.string(), v.guard(isStaffId)),
      v.pipe(v.number(), v.minValue(STAFF_SCALE.min), v.maxValue(STAFF_SCALE.max)),
    ),
  ),
  staffRooms: v.optional(
    v.record(
      v.pipe(v.string(), v.guard(isStaffId)),
      v.pipe(v.number(), v.minValue(STAFF_ROOM.min), v.maxValue(STAFF_ROOM.max)),
    ),
  ),
})
