import { ownLyricsPlace } from './lyrics-place'
import { verseLines } from './verse-lines'
import { heldWordsAt, isStruck } from './held-words'
import { sungLinesOf, verseNumber, type StaffSungLines } from './sung-lines'
import { joinArpeggios } from './arpeggios'
import { comesAndGoes } from './extra-staves'
import {
  UPRIGHT_LOOKS,
  isBaroque,
  baroqueOrnament,
  printedFigures,
  type PrintedFigure,
  endingLabel,
  endingToken,
  sameEnding,
  printedBarNumber,
  isUprightExpression,
  expressionGlyph,
  expressionText,
  tempoEquationSaid,
  keySignature,
  transposedKey,
  meterSymbol,
  type Accidental,
  type Articulation,
  type Fermata,
  type Caesura,
  type Breath,
  breathOf,
  caesuraOf,
  fermataOf,
  type Barline,
  type Clef,
  type CurveSide,
  JUMP_TEXT,
  type NoteLyrics,
  type NoteMarks,
  type BracketLine,
  type LineWordsPlace,
  type OctaveLine,
  type Ornament,
  type MeterChange,
  type TempoChange,
  type TimeSignature,
  sameTime,
  meterParts,
  timeSignatureText,
  beatUnit,
  CLEF_FORMS,
  letterIndex,
  topLineStep,
  type Letter,
  type SpelledNote,
  tempoMark,
  aroundTempo,
  marksRange,
  tempoFlagsOf,
  tempoRange,
  type TempoFlags,
  type TempoLook,
  SWING_TEXT,
  printedParts,
  lookedSymbol,
  passageNumbers,
  type Notehead,
  type QuarterTone,
  type Microtone,
  type ChordPrint,
  chordLines,
  type ChordLook,
  tremoloStrokes,
  unitNote,
  dynamicText,
  type PedalLevel,
  type SidePedal,
  type PedalEvent,
  SIDE_PEDALS,
  tempoTermOf,
  type Tick,
  offsetOfPart,
  bracketedFinger,
  fingeringText,
  type FingerLook,
  voiceOf,
} from '@piano/music'
import { writtenChordMark, writtenTransposition } from './written-pitch'
import {
  clefAt,
  clefIn,
  switchesOn,
  type ChangeLabelKind,
  type InstrumentSwitch,
  type Duration,
  crossedStaff,
  isSingleStaff,
  type Measure,
  type Score,
  type RestEvent,
  type ScoreEvent,
  type ScoreVoice,
  type SingleStaff,
  type StaffId,
  type NotesEvent,
  type PrintedSign,
  type WrittenNote,
  type ScoreSuspension,
} from './types'
import {
  graceOctave,
  isMicrotonal,
  respelledAccidentals,
  type QuarterToneSigns,
} from './accidentals'
import { meterOfTime } from './beats'
import {
  beamedStems,
  beamPlan,
  NOTATION_STYLE,
  type LyricsPlace,
  type NotationStyle,
} from './beams'
import { isUsualTuplet, ticksOf } from './values'
import { escapeXml } from './escape'
import { faceAttrs, facedText, rendOf, styledStaffText } from './text-mei'
import {
  pageTextOf,
  paragraphLook,
  textScale,
  type StyleLayers,
  type TextLook,
} from './text-styles'
import { figureRowsAt, inRows } from './suspensions'
import { runningHeads, type PageHeads } from './running-heads'
import {
  barMarkId,
  midBarlineId,
  clefId,
  switchedClefId,
  changeLabelId,
  chordId,
  graceId,
  layerNumber,
  markId,
  RESOLUTION,
  SUSPENSION_HELD,
  resolutionId,
  staffClass,
  suspendedRow,
  noteId,
  pedalDepthId,
  pedalId,
  pedalMarkOf,
  harmId,
  restId,
  tupletId,
  verseId,
  type BarMarkKind,
} from './ids'
import {
  type BarRange,
  looseEnds,
  planSpans,
  qualifierElement,
  spanElement,
  startsBefore,
  type PlannedSpan,
  type SpanPlan,
} from './span-plan'
import { drawnBars, type DrawnBar } from './written-bars'

const HEAD_ATTRIBUTE: Readonly<Record<Notehead, string>> = {
  cross: 'head.shape="x"',
  diamond: 'head.shape="diamond"',
  slash: 'head.shape="slash"',
  triangle: 'head.shape="isotriangle"',
  square: 'head.shape="square"',
  bracketed: 'head.mod="paren"',
  'square-bracketed': 'head.mod="paren"',
}

const STEM_LENGTH = 7

const staffOpen = (n: number, staff: StaffId): string =>
  `<staff n="${n}" type="${staffClass(staff)}">`

function layerOpen(n: number, cue = false): string {
  const type = [n > 1 && `voice-${n}`, cue && 'cue'].filter(Boolean).join(' ')
  return `<layer n="${n}"${type ? ` type="${type}"` : ''}>`
}

const pedalFunc = (pedal: SidePedal | undefined): string =>
  pedal ? ` func="${pedal === 'sostenuto' ? 'sostenuto' : 'soft'}"` : ''
const DEPTH_BEFORE_PED = 4
const DEPTH_BEFORE_CHANGE = 8
const PEDAL_LEVEL_SIGNS: Readonly<Record<PedalLevel, string>> = { 0.25: '¼', 0.5: '½', 0.75: '¾' }

export interface RoomOverChord {
  readonly tall: number
  readonly least: number
}

export const ROOM_OVER_CHORD = '-room'
const SYMBOL_CHAR = 0.6
const TALL_SPACE = 0.25
const SMALL_SPACE = 0.45
const PER_CENT = 100

function roomOver(id: string, symbol: string, { tall, least }: RoomOverChord): string {
  const short = least - symbol.length * SYMBOL_CHAR - tall * TALL_SPACE
  const spaces = '\u00A0'.repeat(Math.max(0, Math.ceil(short / SMALL_SPACE)))
  return `<rend xml:id="${id}${ROOM_OVER_CHORD}"><rend fontsize="${Math.round(tall * PER_CENT)}%">\u00A0</rend>${spaces ? `<rend>${spaces}</rend>` : ''}</rend>`
}

interface MeiOptions {
  readonly roomOverChords?: RoomOverChord | undefined
  readonly title?: string
  readonly staves?: readonly StaffId[]
  readonly fingers?: boolean
  readonly chordSymbols?: boolean
  readonly timeBefore?: TimeSignature | undefined
  readonly next?: NextSystem | undefined
  readonly labels?: StaffLabels | undefined
  readonly systemStarts?: readonly number[] | undefined
  readonly bars?: BarRange | undefined
  readonly heads?: PageHeads | undefined
  readonly chordPrint?: ChordPrint | undefined
  readonly tempoLook?: TempoLook | undefined
  readonly style?: NotationStyle | undefined
  readonly credits?: HeadCredits | undefined
  readonly styles?: StyleLayers | undefined
  readonly hides?: 'absent' | 'empty' | undefined
}

export interface HeadCredits {
  readonly words: readonly string[]
  readonly music: readonly string[]
  readonly arranger: string
}

const composersOf = (credits: HeadCredits | undefined): string =>
  credits
    ? [...credits.words, ...credits.music, ...(credits.arranger ? [credits.arranger] : [])]
        .map((line) => `<composer>${escapeXml(line)}</composer>`)
        .join('')
    : ''

export interface PrintedName {
  readonly text: string
  readonly short?: string | undefined
  readonly placeholder?: boolean
}

export type StaffLabels = Readonly<Partial<Record<SingleStaff | 'piano', PrintedName>>>

const TYPED_NUMBER = /^\s*(\d+)\s*\.\s*(\S.*)$/s

const typed = (...kinds: readonly (string | false | undefined)[]): string => {
  const kept = kinds.filter(Boolean)
  return kept.length > 0 ? ` type="${kept.join(' ')}"` : ''
}

export type NextSystem = Pick<
  Measure,
  'key' | 'time' | 'clefs' | 'meterChange' | 'timeAnnounced' | 'transpositions' | 'switches'
> &
  Partial<Pick<Measure, 'staves'>>

function tupletLook(
  style: NotationStyle | undefined,
  own: NoteMarks | undefined,
  usual: boolean,
): string {
  const number =
    own?.tupletNoNumber || style?.tupletNumber === 'none'
      ? ' num.visible="false"'
      : style?.tupletNumber === 'ratio' || !usual
        ? ' num.format="ratio"'
        : ''
  const bracket = own?.tupletNoBracket
    ? ' bracket.visible="false"'
    : style?.tupletBracket === 'always'
      ? ' bracket.visible="true"'
      : style?.tupletBracket === 'never'
        ? ' bracket.visible="false"'
        : ''
  return number + bracket
}

export function scoreToMei(written: Score, options: MeiOptions = {}): string {
  const score = options.style ? respelledAccidentals(written, options.style) : written
  const { title = '', timeBefore, labels = {} } = options
  const staves = (options.staves ?? score.staves).filter((staff) => score.staves.includes(staff))
  const number = (staff: StaffId) => staves.indexOf(staff) + 1
  const isExtra = (staff: StaffId) => score.extras?.includes(staff) === true
  const isPlain = (staff: StaffId): staff is SingleStaff => isSingleStaff(staff) && !isExtra(staff)
  const piano: readonly StaffId[] = staves.filter((staff) => !isPlain(staff))
  const from = options.bars?.from ?? 0
  const to = options.bars?.to ?? score.measures.length
  const first = score.measures[from]
  const nameOf = (staff: StaffId) =>
    isPlain(staff) ? labels[staff] : piano.length === 1 ? labels.piano : undefined
  const staffDef = (staff: StaffId, named = true) => {
    const scale = options.style?.staffScales?.[staff]
    const space = options.style?.staffSpaces?.[staff]
    const attrs = `n="${number(staff)}" lines="5" ${clefAttrs(clefIn(first ?? {}, staff))}${staffKey(score, first ?? {}, staff)}${scale ? ` scale="${scale}%"` : ''}${space ? ` spacing="${space * 2}vu"` : ''}`
    const name = named ? nameOf(staff) : undefined
    return name === undefined
      ? `<staffDef ${attrs}/>`
      : `<staffDef ${attrs}>${label(name)}</staffDef>`
  }
  const lowShape = (staff: StaffId) => CLEF_FORMS[clefIn(first ?? {}, staff)].shape === 'F'
  const pairs = (upper: SingleStaff, lower: SingleStaff | undefined) => {
    const top = labels[upper]?.text
    return (
      lower !== undefined &&
      top !== undefined &&
      top !== '' &&
      labels[lower]?.text === top &&
      !lowShape(upper) &&
      lowShape(lower)
    )
  }
  const pianoXml =
    piano.length > 1
      ? `<staffGrp symbol="brace" bar.thru="true">${
          labels.piano === undefined ? '' : label(labels.piano)
        }${piano.map((staff) => staffDef(staff)).join('')}</staffGrp>`
      : piano.map((staff) => staffDef(staff)).join('')
  const singleNextTo = (staff: StaffId, by: -1 | 1) => {
    const next = staves[staves.indexOf(staff) + by]
    return next !== undefined && isPlain(next) ? next : undefined
  }
  const defs = staves.flatMap((staff): { staff: StaffId; xml: string }[] => {
    if (!isPlain(staff)) return staff === piano[0] ? [{ staff, xml: pianoXml }] : []
    const above = singleNextTo(staff, -1)
    if (above !== undefined && pairs(above, staff)) return []
    const below = singleNextTo(staff, 1)
    if (!pairs(staff, below) || below === undefined) return [{ staff, xml: staffDef(staff) }]
    const name = labels[staff]
    return [
      {
        staff,
        xml: `<staffGrp symbol="brace" bar.thru="true">${name ? label(name) : ''}${staffDef(staff, false)}${staffDef(below, false)}</staffGrp>`,
      },
    ]
  })
  for (const { staves: grouped, barlinesJoined } of score.brackets ?? []) {
    const inGroup = ({ staff }: { readonly staff: StaffId }) =>
      isPlain(staff) && grouped.includes(staff)
    const at = defs.findIndex(inGroup)
    const inside = defs.filter(inGroup)
    const run = defs.slice(at, at + inside.length)
    const [top] = run
    if (top === undefined || run.length < 2 || run.some((def) => !inside.includes(def))) continue
    const xml = run.map((def) => def.xml).join('')
    defs.splice(at, run.length, {
      staff: top.staff,
      xml: `<staffGrp symbol="bracket"${barlinesJoined ? ' bar.thru="true"' : ''}>${xml}</staffGrp>`,
    })
  }
  const optimized =
    score.optimize === true ||
    (options.hides !== undefined && comesAndGoes(staves, score.measures.slice(from, to)))
  const time = first?.time ?? null
  const ahead = timeBefore ?? score.measures[from - 1]?.time
  const continues = ahead !== undefined && time !== null && sameTime(ahead, time)
  const timeUnprinted =
    (continues && first?.meterChange === undefined) ||
    first?.timeAnnounced === true ||
    (timeHiddenFrom(score)[from] === true && !printsX(first))
  const scoreDef = `<scoreDef${optimized ? ' optimize="true"' : ''} ${first && printsX(first) ? openTime(first.time) : meterAttrs(time, score)}${timeUnprinted ? ' meter.visible="false"' : ''} key.sig="${keySig(
    keySignature(first?.key ?? score.key),
  )}">${timeUnprinted ? '' : timeGroup(first)}${runningHeads(options.heads, options.styles ?? [])}<staffGrp>${defs.map(({ xml }) => xml).join('')}</staffGrp></scoreDef>`

  const bars = drawnBars(score.measures, from, to)
  const writer = new Writer(score, staves, options, bars, optimized && options.hides === 'absent')
  const hiddenAt = timeHiddenFrom(score)
  const body: (string | (() => string))[] = []
  let ending: Measure | undefined
  for (const bar of bars) {
    const index = bar.first
    const measure = score.measures[index]
    if (!measure) continue
    if (!sameEnding(measure, ending)) {
      if (ending?.ending !== undefined) body.push('</ending>')
      if (measure.ending !== undefined)
        body.push(
          `<ending xml:id="${barMarkId(index, 'ending')}" n="${endingToken(measure)}" label="${escapeXml(endingLabel(measure))}">`,
        )
      ending = measure
    }
    const before = index > from ? score.measures[index - 1] : undefined
    const changes = before
      ? changedAttrs(score, measure, before, options.style, hiddenAt[index] === true)
      : ''
    const keys = before
      ? staffKeys(score, measure, before, staves, changes.includes('key.sig'))
      : ''
    if (changes || keys)
      body.push(changedDef(changes, before && !hiddenAt[index] ? timeGroup(measure) : '', keys))
    if (index > from && options.systemStarts?.includes(index)) body.push('<sb/>')
    body.push(writer.measure(measure, bar))
  }
  if (ending !== undefined) body.push('</ending>')
  const last = score.measures[to - 1]
  if (options.next && last)
    body.push(courtesy(score, last, options.next, staves, options.style, hiddenAt[to - 1] === true))

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<mei xmlns="http://www.music-encoding.org/ns/mei" meiversion="5.0">',
    `<meiHead><fileDesc><titleStmt><title>${escapeXml(title)}</title>${composersOf(options.credits)}</titleStmt><pubStmt/></fileDesc></meiHead>`,
    '<music><body><mdiv><score>',
    scoreDef,
    `<section><sb/>${body.map((part) => (typeof part === 'string' ? part : part())).join('')}</section>`,
    '</score></mdiv></body></music></mei>',
  ].join('\n')
}

const CAESURA_GLYPH: Readonly<Record<Caesura, string>> = {
  caesura: '',
  'caesura-thick': ' glyph.auth="smufl" glyph.name="caesuraThick"',
  'caesura-short': ' glyph.auth="smufl" glyph.name="caesuraShort"',
  'caesura-curved': ' glyph.auth="smufl" glyph.name="caesuraCurved"',
  'caesura-stroke': ' glyph.auth="smufl" glyph.name="caesuraSingleStroke"',
}

const ACCID: Readonly<Record<Accidental, string>> = {
  [-3]: 'tf',
  [-2]: 'ff',
  [-1]: 'f',
  0: 'n',
  1: 's',
  2: 'x',
  3: 'ts',
}
type QuarterSigns = Readonly<Record<Accidental, Readonly<Record<QuarterTone, string>>>>

const STEIN_ACCID: QuarterSigns = {
  [-3]: { 1: 'tf', [-1]: 'tf' },
  [-2]: { 1: 'ffu', [-1]: 'ffd' },
  [-1]: { 1: 'fu', [-1]: '3qf' },
  0: { 1: '1qs', [-1]: '1qf' },
  1: { 1: '3qs', [-1]: 'sd' },
  2: { 1: 'xu', [-1]: 'xd' },
  3: { 1: 'ts', [-1]: 'ts' },
}

const MICROTONE_ACCID: Readonly<Record<Microtone, string>> = {
  'koma-sharp': 'ks',
  'bakiye-sharp': 'bs',
  'kucuk-mucenneb-sharp': 'kms',
  'buyuk-mucenneb-sharp': 'bms',
  'koma-flat': 'kf',
  'bakiye-flat': 'bf',
  'kucuk-mucenneb-flat': 'kmf',
  'buyuk-mucenneb-flat': 'bmf',
  sori: 'sori',
  koron: 'koron',
}

const QUARTER_ACCID: Readonly<Record<QuarterToneSigns, QuarterSigns>> = {
  stein: STEIN_ACCID,
  arrows: {
    ...STEIN_ACCID,
    [-1]: { 1: 'fu', [-1]: 'fd' },
    0: { 1: 'nu', [-1]: 'nd' },
    1: { 1: 'su', [-1]: 'sd' },
  },
}
const ARTIC: Readonly<Partial<Record<Articulation, string>>> = {
  staccato: 'stacc',
  staccatissimo: 'stacciss',
  accent: 'acc',
  tenuto: 'ten',
  portato: 'ten-stacc',
  marcato: 'marc',
  stress: 'acc',
  unstress: 'acc',
  upbow: 'upbow',
  downbow: 'dnbow',
  stopped: 'stop',
  open: 'open',
}
function articsOf(marks: NoteMarks | undefined, staff: StaffId, tick: Tick, layer: number): string {
  return (marks?.articulations ?? [])
    .flatMap((artic) => {
      const sign = ARTIC[artic]
      const by = marks?.offset?.[artic]
      return sign
        ? [
            `<artic xml:id="${markId(staff, tick, layer, artic)}" artic="${sign}"${marks?.articSide ? ` place="${marks.articSide}"` : ''}${by?.y ? ` vo="${by.y}"` : ''}${by?.x ? ` ho="${by.x}"` : ''}/>`,
          ]
        : []
    })
    .join('')
}
function ownAttrs(marks: NoteMarks, staff: StaffId, tick: Tick, layer: number, kind: string) {
  const { x: along, y: by } = offsetOfPart(marks.offset, kind)
  return `xml:id="${markId(staff, tick, layer, kind)}"${by ? ` vo="${by}"` : ''}${along ? ` ho="${along}"` : ''}`
}
const FERMATA_SHAPE: Readonly<Record<Fermata, string>> = {
  fermata: '',
  'fermata-short': ' shape="angular"',
  'fermata-long': ' shape="square"',
  'fermata-very-short': 'fermataVeryShort',
  'fermata-very-long': 'fermataVeryLong',
  'fermata-short-henze': 'fermataShortHenze',
  'fermata-long-henze': 'fermataLongHenze',
  curlew: 'curlew',
}
const fermataLook = (fermata: Fermata, above: boolean): string => {
  const shape = FERMATA_SHAPE[fermata]
  if (shape === '' || shape.startsWith(' ')) return shape
  const name = fermata === 'curlew' ? shape : `${shape}${above ? 'Above' : 'Below'}`
  return ` glyph.auth="smufl" glyph.name="${name}"`
}
const BREATH_GLYPH: Readonly<Record<Breath, string>> = {
  breath: '',
  'breath-tick': ' glyph.auth="smufl" glyph.name="breathMarkTick"',
  'breath-upbow': ' glyph.auth="smufl" glyph.name="breathMarkUpbow"',
  'breath-salzedo': ' glyph.auth="smufl" glyph.name="breathMarkSalzedo"',
}
const RIGHT: Readonly<Record<Barline, string>> = {
  double: 'dbl',
  final: 'end',
  repeat: 'rptend',
  dashed: 'dashed',
  dotted: 'dotted',
  heavy: 'heavy',
  heavyDouble: 'dblheavy',
  tick: 'single',
  short: 'single',
  invisible: 'invis',
}
const BAR_PLACE: Readonly<Partial<Record<Barline, string>>> = {
  tick: ' bar.len="2" bar.place="7"',
  short: ' bar.len="4" bar.place="2"',
}

const harmText = (
  { symbol, look }: { readonly symbol: string; readonly look?: ChordLook },
  print: ChordPrint | undefined,
): string => {
  const { root, letters, raised, bass } = printedParts(symbol, print)
  const up = raised ? `<rend rend="sup">${escapeXml(raised)}</rend>` : ''
  return lookedSymbol(`${escapeXml(root + letters)}${up}${escapeXml(bass)}`, look)
}

const TEMPO_LIFT = 6

const regular = (text: string) => `<rend fontweight="normal">${text}</rend>`

const UPRIGHT_BRACKETS = [
  '<rend fontstyle="normal">(</rend>',
  '<rend fontstyle="normal">)</rend>',
] as const

const words = (text: string | undefined, look: TextLook) =>
  text ? `${facedText(text, look)}\u00A0` : ''

const stacked = (names: string) => names.split(', ').map(escapeXml).join('<lb/>')

const label = ({ text, short, placeholder }: PrintedName) =>
  `${text ? `<label><rend fontsize="small"${placeholder ? ' fontstyle="italic"' : ''}>${stacked(text)}</rend></label>` : ''}${
    short ? `<labelAbbr><rend fontsize="small">${stacked(short)}</rend></labelAbbr>` : ''
  }`

const keySig = (fifths: number) =>
  fifths === 0 ? '0' : `${Math.abs(fifths)}${fifths > 0 ? 's' : 'f'}`

function clefAttrs(clef: Clef, prefix = 'clef.'): string {
  const { shape, line, octaves, hidden } = CLEF_FORMS[clef]
  const dis =
    octaves === 0
      ? ''
      : ` ${prefix}dis="${Math.abs(octaves) === 2 ? 15 : 8}" ${prefix}dis.place="${octaves > 0 ? 'above' : 'below'}"`
  return `${prefix}shape="${shape === 'percussion' ? 'perc' : shape}" ${prefix}line="${line}"${dis}${hidden ? ` ${prefix}visible="false"` : ''}`
}

const openTime = ({ unit }: TimeSignature): string =>
  `meter.count="0" meter.unit="${unit}" meter.form="num"`

const printsX = (measure: NextSystem | undefined): boolean => measure?.meterChange?.hidden === 'x'

const meterAttrs = (
  time: TimeSignature | null,
  score: Pick<Score, 'meter' | 'timeSymbol'>,
  change?: MeterChange,
) => {
  const [count = '', unit = ''] = timeSignatureText(time ?? meterParts(score.meter)).split('/')
  const meter = time ? meterOfTime(time) : score.meter
  const symbol = change ? change.symbol : score.timeSymbol && meter ? meterSymbol(meter) : null
  return `meter.count="${count}" meter.unit="${unit}"${symbol ? ` meter.sym="${symbol}"` : ''}`
}

const cancels = (style: NotationStyle | undefined, from: number, to: number): boolean => {
  const rule = style?.keyCancellation ?? NOTATION_STYLE.keyCancellation
  return from !== 0 && (rule === 'always' || (rule === 'toOpen' && to === 0))
}

const TREBLE_SHARPS = [8, 5, 9, 6, 3, 7, 4]
const TREBLE_FLATS = [4, 7, 3, 6, 2, 5, 1]
const TOP_LINE = 8
const MIDDLE_LINE = 4
const CUE_STEM = 6
const REST_CLEAR = 2

function signaturePlaces(fifths: number, clef: Clef): number[] {
  const moved = (((topLineStep('treble') - topLineStep(clef)) % 7) + 7) % 7
  const offset = moved > 3 ? moved - 7 : moved
  return (fifths > 0 ? TREBLE_SHARPS : TREBLE_FLATS).slice(0, Math.abs(fifths)).map((place) => {
    const loc = place + offset
    return offset > 0 && loc > TOP_LINE ? loc - 7 : loc
  })
}

const timeGroup = (measure: NextSystem | undefined): string => {
  const { meter, with: others = [] } = measure?.meterChange ?? {}
  if (!meter || others.length === 0) return ''
  const signs = [meter, ...others].map((each) => {
    const [count = '', unit = ''] = timeSignatureText(meterParts(each)).split('/')
    return `<meterSig count="${count}" unit="${unit}"/>`
  })
  return `<meterSigGrp func="alternating">${signs.join('')}</meterSigGrp>`
}

const changedDef = (attrs: string, time: string, keys: string): string =>
  `<scoreDef${attrs}>${time}${keys ? `<staffGrp>${keys}</staffGrp>` : ''}</scoreDef>`

export function timeHiddenFrom(score: Score): boolean[] {
  let hidden = score.timeHidden === true
  return score.measures.map((measure) => {
    if (measure.meterChange) hidden = measure.meterChange.hidden !== undefined
    return hidden
  })
}

function changedAttrs(
  score: Score,
  measure: NextSystem,
  before: NextSystem,
  style: NotationStyle | undefined,
  hidden: boolean,
): string {
  const time = printsX(measure)
    ? ` ${openTime(measure.time)}`
    : !sameTime(before.time, measure.time) || measure.meterChange !== undefined
      ? ` ${meterAttrs(measure.time, score, measure.meterChange)}${hidden || measure.timeAnnounced ? ' meter.visible="false"' : ''}`
      : ''
  const keyOf = (m: NextSystem) => keySignature(m.key ?? score.key)
  const [from, to] = [keyOf(before), keyOf(measure)]
  const cancel = cancels(style, from, to) ? ' keysig.cancelaccid="before"' : ''
  const key = from !== to ? ` key.sig="${keySig(to)}"${cancel}` : ''
  return `${time}${key}`
}

type KeyPlace = Pick<Measure, 'key' | 'transpositions' | 'switches'>

const staffKey = (score: Score, measure: KeyPlace, staff: StaffId, always = false): string => {
  const shift = writtenTransposition(score, measure, staff)
  if (shift === 0 && !always) return ''
  return ` key.sig="${keySig(keySignature(transposedKey(measure.key ?? score.key, shift)))}"`
}

const changedStaffKey = (
  score: Score,
  measure: KeyPlace,
  before: KeyPlace,
  staff: StaffId,
  keyed: boolean,
): string => {
  const switched =
    writtenTransposition(score, measure, staff) !==
    writtenTransposition(score, before, staff, Infinity)
  return keyed || switched ? staffKey(score, measure, staff, switched) : ''
}

const staffKeys = (
  score: Score,
  measure: KeyPlace,
  before: KeyPlace,
  staves: readonly StaffId[],
  keyed: boolean,
): string =>
  staves
    .map((staff, index) => {
      const key = changedStaffKey(score, measure, before, staff, keyed)
      return key ? `<staffDef n="${index + 1}"${key}/>` : ''
    })
    .join('')

function courtesy(
  score: Score,
  last: Measure,
  next: NextSystem,
  staves: readonly StaffId[],
  style: NotationStyle | undefined,
  hidden: boolean,
): string {
  const unprinted = next.meterChange ? next.meterChange.hidden !== undefined : hidden
  const attrs = changedAttrs(score, next, last, style, unprinted)
  const keyed = attrs.includes('key.sig')
  const keys = staffKeys(score, next, last, staves, keyed)
  if (!attrs && !keys) return ''
  const def = changedDef(attrs, unprinted ? '' : timeGroup(next), keys)
  const empty = staves
    .map((staff, index) => `${staffOpen(index + 1, staff)}<layer n="1"><mSpace/></layer></staff>`)
    .join('')
  return `<pb/>${def}<measure xml:id="m-next" n="${score.measures.length + 1}">${empty}</measure>`
}

const boxed = (text: string, box?: true): string => (box ? `<rend rend="box">${text}</rend>` : text)

function accidOf(spelled: SpelledNote, { accidental, courtesy }: PrintedSign) {
  const altered = spelled.accidental !== 0 ? `accid.ges="${ACCID[spelled.accidental]}"` : ''
  if (accidental === null) return { attr: altered, element: '' }
  const printed = `accid="${ACCID[accidental]}"`
  if (!courtesy) return { attr: printed, element: '' }
  const enclosed = `enclose="${courtesy === 'square' ? 'brack' : 'paren'}"`
  return { attr: '', element: `<accid ${[printed, altered, enclosed].filter(Boolean).join(' ')}/>` }
}

const TRILL_ACCID = { sharp: 's', flat: 'f', natural: 'n' } as const

const ringed = (said: string, look: FingerLook | undefined): string =>
  look === 'ring' ? `<rend rend="circle">${said}</rend>` : said

const fingerTypes = (...types: readonly (string | false)[]): string => {
  const named = types.filter(Boolean)
  return named.length > 0 ? ` type="${named.join(' ')}"` : ''
}

function fingerSaid({ finger, fingerMarks = {}, fingerLater }: WrittenNote): string {
  if (finger === undefined) return ''
  const { fingerTo: _to, ...own } = fingerMarks
  const kept = fingerLater ? own : fingerMarks
  return ringed(fingeringText(finger, kept, '–'), fingerMarks.fingerLook)
}

interface Layer {
  readonly first: boolean
  readonly staff: StaffId
  readonly key: string
  readonly n: number
  readonly lyrics?: ScoreVoice['lyrics']
  readonly up?: boolean
  readonly verses?: ReadonlyMap<Tick, string> | undefined
}

const durationAttrs = ({ value, dots }: Duration): string =>
  `dur="${value === 0.5 ? 'breve' : value}"${dots > 0 ? ` dots="${dots}"` : ''}`

const layerOf = (staff: StaffId, voice: ScoreVoice, index: number): Layer => {
  const n = layerNumber(voice, index)
  return {
    staff,
    first: index === 0,
    key: `${staff} ${n}`,
    n,
    ...(voice.lyrics ? { lyrics: voice.lyrics } : {}),
    ...(voice.stem === 'auto' ? {} : { up: voice.stem === 'up' }),
  }
}

interface Opened {
  readonly id: string
  readonly tick: number
}

interface Open {
  readonly layer: Layer
  octave?: Opened & {
    readonly line: OctaveLine
    readonly measure: number
    readonly vo?: number
    readonly ho?: number
    last: string
  }
  bracket?: Opened & {
    readonly line: BracketLine
    readonly words?: string
    readonly wordsAt?: LineWordsPlace
    readonly measure: number
    readonly vo?: number
    readonly ho?: number
    last: string
    goesOn?: boolean
  }
  gliss?: Opened & {
    readonly measure: number
    readonly vo: number
    readonly ho: number
    readonly wavy: boolean
  }
}

const BRACKET_FORMS: Readonly<Record<BracketLine, string>> = {
  bracket: 'solid',
  'bracket-dashed': 'dashed',
  'bracket-dotted': 'dotted',
  'bracket-start': 'solid',
  'bracket-end': 'solid',
  line: 'solid',
  'line-dashed': 'solid',
  'line-arrow': 'solid',
  'line-dashed-arrow': 'solid',
  'line-wavy': 'solid',
  'line-thick': 'solid',
  'line-widening': 'solid',
  'line-narrowing': 'solid',
  'trill-line': 'wavy',
}

const bracketLine = (
  staff: number,
  xmlId: string,
  { id, line, last, vo, ho, words, wordsAt, goesOn }: Omit<NonNullable<Open['bracket']>, 'measure'>,
) =>
  line === 'trill-line'
    ? `<trill xml:id="${xmlId}" staff="${staff}" startid="#${id}" endid="#${last}" extender="true"${vo ? ` vo="${vo}"` : ''}${ho ? ` ho="${ho}"` : ''}/>`
    : `<bracketSpan xml:id="${xmlId}" staff="${staff}" startid="#${id}" endid="#${last}"${vo ? ` vo="${vo}"` : ''}${ho ? ` ho="${ho}"` : ''} func="analytical" lform="${BRACKET_FORMS[line]}"${typed(BRACKET_FORMS[line] === 'solid' && line !== 'bracket' && line, goesOn && 'goes-on')}${words ? ` label="${wordsAt ?? 'start'}:${escapeXml(words)}"` : ''}/>`

const octaveLine = (
  staff: number,
  xmlId: string,
  { id, line, last, vo, ho }: Omit<NonNullable<Open['octave']>, 'measure'>,
) =>
  `<octave xml:id="${xmlId}" staff="${staff}" startid="#${id}" endid="#${last}"${vo ? ` vo="${vo}"` : ''}${ho ? ` ho="${ho}"` : ''} dis="${line.slice(0, -2)}" dis.place="${line.endsWith('a') ? 'above' : 'below'}"/>`

function tremoloPairs(
  events: readonly ScoreEvent[],
): Map<number, { readonly duration: Duration; readonly unit: number }> {
  const pairs = new Map<number, { readonly duration: Duration; readonly unit: number }>()
  events.forEach((event, index) => {
    const next = events[index + 1]
    const strokes = event.kind === 'notes' ? event.marks?.twoNoteTremolo : undefined
    if (!strokes || next?.kind !== 'notes' || pairs.has(index - 1)) return
    const { value, dots, tuplet } = event.duration
    const same =
      next.duration.value === value && next.duration.dots === dots && !next.duration.tuplet
    if (!same || tuplet || (value !== 4 && value !== 2)) return
    pairs.set(index, { duration: { value: value === 4 ? 2 : 1, dots }, unit: 4 * 2 ** strokes })
  })
  return pairs
}

function beamOpen(
  events: readonly ScoreEvent[],
  beams: readonly (readonly number[])[],
  index: number,
): string {
  const group = beams.find((each) => each[0] === index) ?? []
  const centred = group.some((at) => {
    const event = events[at]
    return event?.kind === 'notes' && event.marks?.beamCentred
  })
  const place = centred ? ' place="mixed"' : ''
  const marked = group
    .map((at) => events[at])
    .find((event) => event?.kind === 'notes' && event.marks?.feather)
  const first = events[index]
  const lift = first?.kind === 'notes' ? first.marks?.offset : undefined
  const head = lift?.beamHead?.y ?? 0
  const tail = lift?.beamTail?.y ?? 0
  const feather = marked?.kind === 'notes' ? marked.marks?.feather : undefined
  const form = feather && (feather === 'accel' ? 'acc' : 'rit')
  const looks = typed(
    form && `feather-${form}`,
    (head !== 0 || tail !== 0) && `lift-${head}_${tail}`,
  )
  return `<beam${looks}${form ? ` form="${form}"` : ''}${place}>`
}

const CHANGE_LABEL_STYLE: Readonly<Record<ChangeLabelKind, string | undefined>> = {
  instrument: 'paragraph.instrumentchangelabels',
  warning: 'paragraph.instrumentchangelabels',
  divisi: undefined,
  unison: undefined,
  cue: undefined,
}

function barRestOf(
  events: readonly ScoreEvent[],
  measure: Measure,
  meter: Score['meter'],
): RestEvent | undefined {
  const [first] = events
  if (first?.kind !== 'rest' || first.tick !== measure.startTick) return undefined
  const full = measure.time.count * ticksOf({ value: measure.time.unit, dots: 0 }, meter)
  const silent = events.every(
    (event) =>
      event.kind === 'rest' &&
      !event.hidden &&
      !event.consolidated &&
      event.tupletAt === undefined &&
      (event === first || !event.marks),
  )
  return measure.ticks === full && silent && !measure.midBarlines ? first : undefined
}

const NO_BREAK_SPACE = '\u00a0'

interface TempoSaid {
  readonly words?: string | undefined
  readonly upTo?: number | undefined
  readonly flags: TempoFlags
}

const HANGS_ON_NOTE = /^<[^>]* (?:startid|endid|plist)="/

const onOssia = (xml: string) => xml.replace(/xml:id="/g, 'xml:id="o-').replace(/"#/g, '"#o-')

const AFTER_BARLINE = 0.01

interface TieLook {
  readonly side: CurveSide | undefined
  readonly dashed: true | undefined
  readonly lift: { readonly head: number; readonly tail: number }
}

interface TieStart extends Omit<TieLook, 'lift'> {
  readonly bar: number
  readonly layer: number
  readonly tick: number
  readonly marks: NoteMarks | undefined
}

function liftOf(marks: NoteMarks | undefined, midi: number, into: number): TieLook['lift'] {
  const raised = (end: 'h' | 't') => marks?.offset?.[`tie${midi}-${into}-${end}`]?.y ?? 0
  return { head: raised('h'), tail: raised('t') }
}

interface CarriedTie {
  readonly layer: string
  readonly midi: number
  readonly id: string
}

interface HeldLine {
  readonly notes: number
  readonly drawn: boolean
}

const HELD_ON = '\u200b'

class Writer {
  private readonly tied = new Map<string, Map<number, string>>()
  private readonly carried = new Map<StaffId, CarriedTie[]>()
  private readonly open = new Map<string, Open>()
  private readonly words = new Map<string, boolean>()
  private readonly numbered = new Set<string>()
  private readonly held = new Map<string, HeldLine>()
  private readonly lines: StaffSungLines
  private readonly spans = new Map<number, string[]>()
  private readonly tieStarts = new Map<string, TieStart>()
  private readonly passages: ReadonlyMap<number, number>
  private index = 0
  private stamp: (tick: number) => number = () => 1
  private ossiaWriter: Writer | null = null
  private verseLines = verseLines([])

  private readonly score: Score
  private readonly staves: readonly StaffId[]
  private readonly keepsResting: boolean
  private readonly options: MeiOptions
  private readonly bars: readonly DrawnBar[]

  private readonly spanned: SpanPlan
  private readonly sung: ReadonlyMap<StaffId, ReadonlySet<number>>
  private readonly dynamics = new Set<string>()
  private readonly looks: {
    readonly tempo: TextLook
    readonly rehearsal: TextLook
    readonly lyrics: TextLook
    readonly chords: TextLook
  }

  private readonly pedalRows: readonly (SidePedal | undefined)[]

  constructor(
    score: Score,
    staves: readonly StaffId[],
    options: MeiOptions,
    bars: readonly DrawnBar[],
    keepsResting: boolean,
    ossia = false,
  ) {
    this.score = score
    this.bars = bars
    this.pedalRows = [undefined, ...SIDE_PEDALS].filter((row) =>
      score.measures.some((measure) => measure.pedal?.some(({ pedal }) => pedal === row)),
    )
    this.staves = staves
    this.keepsResting = keepsResting
    this.options = options
    this.passages = passageNumbers(score.measures)
    const layers = options.styles ?? []
    this.looks = {
      tempo: paragraphLook('paragraph.tempo', layers),
      rehearsal: paragraphLook('paragraph.rehearsalmarks', layers),
      lyrics: paragraphLook('paragraph.lyrics', layers),
      chords: paragraphLook('paragraph.chordsymbols', layers),
    }
    this.spanned = planSpans(
      score,
      (ossia ? score.ossiaSpans : score.spans) ?? [],
      staves,
      (measure, staff) => (ossia ? measure.ossia?.[staff] : measure.staves[staff]),
      bars,
      options.bars,
    )
    this.sung = this.sungBars()
    const from = options.bars?.from ?? 0
    this.lines = score.sungLines ?? sungLinesOf(score.measures, from, staves)
    for (const { staff, layer, verse, notes } of score.heldWords ??
      heldWordsAt(score.measures, from, staves))
      this.held.set(`${staff} ${layer} ${verse}`, { notes, drawn: false })
  }

  private pedalRowsOver(
    pedal: SidePedal | undefined,
    place: string,
    there: readonly PedalEvent[] = [],
  ): string[] {
    const over = this.pedalRows.slice(0, Math.max(0, this.pedalRows.indexOf(pedal)))
    return over
      .filter((row) => !there.some((each) => each.pedal === row))
      .map(() => `<pedal type="room" ${place} dir="down"/>`)
  }

  private sungBars(): ReadonlyMap<StaffId, ReadonlySet<number>> {
    const { measures } = this.score
    return new Map(
      this.staves.map((staff) => {
        const sung = measures.flatMap((measure, index) =>
          (measure.staves[staff] ?? []).some(
            (voice) =>
              this.lyricsPlace(staff, voice) === 'below' &&
              voice.events.some((event) => event.kind === 'notes' && event.lyrics?.length),
          )
            ? [index - 1, index, index + 1]
            : [],
        )
        return [staff, new Set(sung)]
      }),
    )
  }

  private lyricsPlace(
    staff: StaffId,
    voice: ScoreVoice,
    standard: LyricsPlace = this.options.style?.lyricsPlace ?? 'below',
  ): LyricsPlace {
    const places = this.options.style?.lyricsPlaces
    return ownLyricsPlace(places, this.score, staff, voiceOf(voice)) ?? standard
  }

  private overWords(staff: StaffId, first: number, last = first): boolean {
    const sung = this.sung.get(staff)
    if (!sung) return false
    for (let bar = first; bar <= last; bar += 1) if (sung.has(bar)) return true
    return false
  }

  private keeper(measure: Measure, staff: StaffId): string {
    const events = (measure.staves[staff] ?? []).flatMap((voice) => voice.events)
    const rests = events.every((event) => event.kind === 'rest')
    const shown = events.some((event) => event.kind === 'rest' && !event.hidden)
    return this.keepsResting && rests && shown ? '<note visible="false" loc="4"/>' : ''
  }

  private number(staff: StaffId) {
    return this.staves.indexOf(staff) + 1
  }

  measure(measure: Measure, { first: index, count, sign }: DrawnBar): () => string {
    this.index = index
    if (this.opensSystem(index)) this.verseLines = this.verseLinesFrom(index)
    if (this.options.style?.verseNumbers === 'system' && this.options.systemStarts?.includes(index))
      this.numbered.clear()
    const next = index + count
    const after = next < this.barsEnd ? this.score.measures[next] : this.options.next
    const last = this.score.measures[next - 1] ?? measure
    const attrs = [
      `xml:id="m-${index}"`,
      `n="${printedBarNumber(this.score.measures, index, this.score.pickup === true)}"`,
      last.barline ? `right="${RIGHT[last.barline]}"${BAR_PLACE[last.barline] ?? ''}` : '',
      measure.repeatStart ? 'left="rptstart"' : '',
    ].filter(Boolean)
    const controls: string[] = []
    const unitTicks = ticksOf({ value: measure.time.unit, dots: 0 }, this.score.meter)
    const at = (tick: number) => 1 + (tick - measure.startTick) / unitTicks
    this.stamp = at
    const ossia = sign ? new Map<StaffId, string>() : this.ossia(measure, index)
    const staves = this.staves.map((staff) => {
      const n = this.number(staff)
      const clef =
        after && clefAt(last, staff, Infinity) !== clefIn(after, staff)
          ? `<clef xml:id="${clefId(next, n)}" ${clefAttrs(clefIn(after, staff), '')}/>`
          : ''
      if (sign) {
        const drawn =
          sign.element && !measure.absent?.includes(staff)
            ? `<${sign.element} xml:id="${barMarkId(index, sign.kind)}-${n}"/>`
            : ''
        return `${staffOpen(n, staff)}<layer n="1">${drawn}${this.keeper(measure, staff)}${clef}</layer></staff>`
      }
      const voices = measure.staves[staff] ?? []
      const layers = this.layers(
        voices,
        staff,
        measure,
        controls,
        `${this.keeper(measure, staff)}${clef}`,
      )
      const written = `${staffOpen(n, staff)}${layers.join('') || `<layer n="1">${clef}</layer>`}</staff>`
      const over = ossia.get(staff)
      return over ? `<ossia>${over}${written}</ossia>` : written
    })
    if (!sign) controls.push(...this.resolutions(measure))
    if (this.opensSystem(index)) controls.push(...this.suspensionsHeld(measure, index))
    this.carryTies()
    const ends = next >= this.barsEnd
    if (ends) this.tiesToNextLine(measure, controls)
    const top = this.number(this.staves[0] ?? 'treble')
    const end = 1 + measure.ticks / unitTicks
    const over = this.options.roomOverChords
    if (this.options.chordSymbols)
      for (const mark of measure.chords) {
        const { tick, look, ...chord } = writtenChordMark(
          this.score,
          measure,
          mark,
          this.staves[0],
          mark.tick,
        )
        if (look !== 'hidden') {
          const { symbol, capo } = chordLines(chord).lower
          const text = harmText({ symbol, ...(look ? { look } : {}) }, this.options.chordPrint)
          const face = faceAttrs({
            ...this.looks.chords,
            bold: true,
            ...(capo ? { italic: true } : {}),
          })
          controls.push(
            `<harm xml:id="${harmId(tick)}" staff="${top}" tstamp="${at(tick)}">${rendOf(text, face)}${over ? roomOver(harmId(tick), symbol, over) : ''}</harm>`,
          )
        }
      }
    const lowest = this.number(this.staves.at(-1) ?? 'bass')
    const look = this.options.style?.pedalLook ?? 'signs'
    if (look !== 'signs' && this.opensSystem(index))
      for (const { pedal, level = 1 } of measure.pedalsHeld ?? [])
        if (!measure.pedal?.some((each) => each.pedal === pedal && each.tick === measure.startTick))
          controls.push(
            ...this.pedalRowsOver(pedal, `staff="${lowest}" tstamp="1"`),
            `<pedal type="held level-${level * 100} ${pedal ?? 'sustain'}"${pedalFunc(pedal)} staff="${lowest}" tstamp="1" dir="down"/>`,
          )
    for (const { tick, kind, offset, level, pedal } of measure.pedal ?? []) {
      controls.push(
        ...this.pedalRowsOver(
          pedal,
          `staff="${lowest}" tstamp="${at(tick)}"`,
          (measure.pedal ?? []).filter((each) => each.tick === tick),
        ),
        `<pedal type="level-${(level ?? 1) * 100} ${pedal ?? 'sustain'}"${pedalFunc(pedal)} xml:id="${pedalId(tick, pedalMarkOf(pedal))}" staff="${lowest}" tstamp="${at(tick)}" dir="${kind === 'change' ? 'bounce' : kind}"${offset?.x ? ` ho="${offset.x}"` : ''}${offset?.y ? ` vo="${offset.y}"` : ''}/>`,
      )
      if (level !== undefined && (look !== 'line' || kind === 'down'))
        controls.push(
          `<dir xml:id="${pedalDepthId(pedalId(tick, pedalMarkOf(pedal)))}" staff="${lowest}" tstamp="${at(tick)}" place="below" ho="${(offset?.x ?? 0) - (kind === 'change' ? DEPTH_BEFORE_CHANGE : DEPTH_BEFORE_PED)}" vo="${(offset?.y ?? 0) - 4}"><rend fontsize="small">${PEDAL_LEVEL_SIGNS[level]}</rend></dir>`,
        )
    }
    const aboveChords = this.options.chordSymbols === true
    const tempoShown = measure.tempo !== undefined && this.options.tempoLook !== 'hidden'
    if (measure.tempo !== undefined && tempoShown && !aboveChords)
      controls.push(this.tempo(measure.tempo, `staff="${top}" tstamp="1"`, this.openingTempo))
    if (aboveChords && (measure.heading || tempoShown))
      controls.push(this.openingLine(measure, index, top))
    for (const [nth, change] of (measure.tempoChanges ?? []).entries())
      controls.push(
        this.tempoChange(
          change,
          measure.time,
          `xml:id="${barMarkId(index, 'tempo', nth)}" staff="${top}" tstamp="${at(measure.startTick + (change.at ?? 0))}"`,
        ),
      )
    if (measure.rehearsal)
      controls.push(
        `<reh xml:id="${barMarkId(index, 'rehearsal')}" staff="${top}" tstamp="${AFTER_BARLINE}" place="above">${rendOf(measure.rehearsal, `${this.looks.rehearsal.border ? ' rend="box"' : ''}${faceAttrs(this.looks.rehearsal)}`)}</reh>`,
      )
    if (measure.heading && !aboveChords)
      controls.push(
        `<dir xml:id="${changeLabelId(index, 'heading', 0)}" staff="${top}" tstamp="0" place="above"><rend fontweight="bold" fontstyle="normal">${escapeXml(measure.heading)}</rend></dir>`,
      )
    for (const [nth, label] of (measure.labels ?? []).entries())
      if (this.staves.includes(label.staff))
        controls.push(
          `<dir xml:id="${changeLabelId(index, label.kind, nth)}" staff="${this.number(label.staff)}" tstamp="${at(label.tick)}" place="above">${
            styledStaffText(
              {
                text: label.text,
                textStyle: CHANGE_LABEL_STYLE[label.kind],
              },
              this.options.styles ?? [],
              changeLabelId(index, label.kind, nth),
            ).xml
          }</dir>`,
        )
    if (measure.segno)
      controls.push(
        `<dir xml:id="${barMarkId(index, 'segno')}" staff="${top}" tstamp="1" place="above">𝄋</dir>`,
      )
    if (measure.coda)
      controls.push(
        `<dir xml:id="${barMarkId(index, 'coda')}" staff="${top}" tstamp="1" place="above">𝄌</dir>`,
      )
    const passage = this.passages.get(index)
    if (passage !== undefined)
      controls.push(
        `<dir xml:id="${barMarkId(index, 'counted')}" staff="${top}" tstamp="${(1 + end) / 2}" place="above"><rend halign="center" fontsize="small">${passage}</rend></dir>`,
      )
    const ending = (kind: BarMarkKind, text: string) =>
      `<dir xml:id="${barMarkId(index, kind)}" staff="${top}" tstamp="${end - 0.01}" place="above"><rend halign="right" fontstyle="italic">${text}</rend></dir>`
    if (last.barline === 'repeat' && last.times) controls.push(ending('times', `${last.times}×`))
    if (last.barFermata)
      for (const staff of this.staves)
        controls.push(
          `<fermata xml:id="${barMarkId(index, 'barFermata')}-${this.number(staff)}" staff="${this.number(staff)}" tstamp="${end}" place="above"/>`,
        )
    if (last.fine) controls.push(ending('fine', 'Fine'))
    if (last.toCoda) controls.push(ending('toCoda', 'To Coda 𝄌'))
    if (last.jump) controls.push(ending('jump', JUMP_TEXT[last.jump]))
    controls.push(...this.looseSpans(index))
    if (ends) {
      this.closeOpenLines()
      this.ossiaWriter?.closeOpenLines()
    }
    return () =>
      `<measure ${attrs.join(' ')}>${staves.join('')}${joinArpeggios(controls).join('')}${this.spansFrom(index).join('')}${this.ossiaWriter?.ossiaMarks(index).join('') ?? ''}</measure>`
  }

  private spansFrom(index: number): string[] {
    const spans = this.spans.get(index) ?? []
    this.spans.set(index, spans)
    return spans
  }

  closeOpenLines() {
    for (const open of this.open.values()) {
      if (open.bracket) open.bracket.goesOn = this.bracketAfter(open.layer) === open.bracket.line
      this.closeLines(open)
    }
  }

  private ossia(measure: Measure, index: number): Map<StaffId, string> {
    this.ossiaWriter ??= new Writer(this.score, this.staves, this.options, this.bars, false, true)
    return this.ossiaWriter.ossiaStaves(measure, index)
  }

  ossiaMarks(index: number): string[] {
    return joinArpeggios(this.spansFrom(index)).flatMap((mark) =>
      HANGS_ON_NOTE.test(mark) ? [onOssia(mark.replace(/ staff="\d+"/, ''))] : [],
    )
  }

  ossiaStaves(measure: Measure, index: number): Map<StaffId, string> {
    this.index = index
    const unitTicks = ticksOf({ value: measure.time.unit, dots: 0 }, this.score.meter)
    this.stamp = (tick: number) => 1 + (tick - measure.startTick) / unitTicks
    const own = this.spansFrom(index)
    const written = new Map<StaffId, string>()
    for (const staff of this.staves) {
      const voices = measure.ossia?.[staff]
      if (!voices || voices.length === 0) continue
      const layers = this.layers(voices, staff, measure, own)
      written.set(staff, `<oStaff n="${this.number(staff)}">${onOssia(layers.join(''))}</oStaff>`)
    }
    this.carryTies()
    own.push(...this.looseSpans(index))
    if (index + 1 >= this.barsEnd) this.tiesToNextLine(measure, own)
    return written
  }

  private closeLines(open: Open, going?: NoteMarks) {
    const { octave, bracket, layer } = open
    if (octave && going?.octave !== octave.line) {
      this.closeLine(layer, octave, 'octave', octaveLine)
      open.octave = undefined
    }
    if (bracket && going?.bracket !== bracket.line) {
      this.closeLine(layer, bracket, 'bracket', bracketLine)
      open.bracket = undefined
    }
  }

  private bracketAfter({ staff, n }: Layer): BracketLine | undefined {
    const after = this.score.measures[this.barsEnd] ?? this.options.next
    const voice = after?.staves?.[staff]?.find((each, v) => layerNumber(each, v) === n)
    const [first] = voice?.events ?? []
    return first?.kind === 'notes' ? first.marks?.bracket : undefined
  }

  private closeLine<Line extends Opened & { readonly measure: number }>(
    { staff, n }: Layer,
    line: Line,
    kind: string,
    written: (staff: number, xmlId: string, line: Line) => string,
  ) {
    this.spansFrom(line.measure).push(
      written(this.number(staff), markId(staff, line.tick, n, kind), line),
    )
  }

  private layers(
    voices: readonly ScoreVoice[],
    staff: StaffId,
    measure: Measure,
    controls: string[],
    afterFirst = '',
  ): string[] {
    const verses = this.versesOf(voices, staff)
    const underCue = this.restUnderCues(voices, staff)
    return voices.map((voice, v) => {
      const stem = voice.stem === 'auto' ? '' : ` stem.dir="${voice.stem}"`
      const layer = { ...layerOf(staff, voice, v), verses: verses[v] }
      const barRest = barRestOf(voice.events, measure, this.score.meter)
      const events = barRest
        ? this.rest(barRest, layer, controls, { place: voice.cue ? '' : underCue })
        : this.layer(voice.events, measure, layer, stem, controls)
      return `${layerOpen(layer.n, voice.cue)}${events}${v === 0 ? afterFirst : ''}</layer>`
    })
  }

  private layer(
    events: readonly ScoreEvent[],
    measure: Measure,
    layer: Layer,
    stem: string,
    controls: string[],
  ): string {
    const { beams, tuplets } = beamPlan(
      events,
      measure,
      this.score.meter,
      this.options.style?.beams,
      this.options.style?.beamRests,
      switchesOn(measure, layer.staff).map(({ tick }) => tick),
    )
    const opens = (groups: readonly (readonly number[])[], index: number) =>
      groups.some((group) => group[0] === index)
    const closes = (groups: readonly (readonly number[])[], index: number) =>
      groups.some((group) => group.at(-1) === index)
    const paired = tremoloPairs(events)
    const written = beamedStems(events, beams)
      .map((event, index) => {
        const pair = paired.get(index) ?? paired.get(index - 1)
        const as = pair ? { ...event, duration: pair.duration } : event
        const next = events[index + 1]
        const splits =
          next?.kind === 'notes' &&
          next.marks?.beam === 'secondary' &&
          beams.some((beam) => beam.includes(index) && beam.includes(index + 1))
        const drawn = this.event(as, layer, stem, controls, splits)
        const tuplet = event.duration.tuplet
        const tupletMarks = event.kind === 'notes' ? event.marks : undefined
        const side = tupletMarks?.tupletSide
        const placed = side ? ` bracket.place="${side}" num.place="${side}"` : ''
        return [
          paired.has(index - 1) ? '' : this.barlineBefore(event, measure, layer),
          this.switchesBetween(events[index - 1]?.tick, event.tick, measure, layer),
          opens(tuplets, index) && tuplet
            ? `<tuplet xml:id="${tupletId(layer.staff, event.tick, layer.n, tuplet.num)}" num="${tuplet.num}" numbase="${tuplet.numbase}"${tupletLook(this.options.style, tupletMarks, isUsualTuplet(tuplet, this.score.meter))}${placed}>`
            : '',
          opens(beams, index) ? beamOpen(events, beams, index) : '',
          paired.has(index) ? `<fTrem unitdur="${paired.get(index)?.unit}">` : '',
          drawn,
          paired.has(index - 1) ? '</fTrem>' : '',
          closes(beams, index) ? '</beam>' : '',
          closes(tuplets, index) ? '</tuplet>' : '',
        ].join('')
      })
      .join('')
    return `${written}${this.switchesBetween(events.at(-1)?.tick, Infinity, measure, layer)}`
  }

  private barlineBefore({ tick }: ScoreEvent, measure: Measure, layer: Layer): string {
    const nth = (measure.midBarlines ?? []).findIndex(({ at }) => measure.startTick + at === tick)
    const line = measure.midBarlines?.[nth]
    if (!line || !layer.first) return ''
    const length = BAR_PLACE[line.barline] ? ` type="${line.barline}"` : ''
    const id = midBarlineId(this.index, nth, this.number(layer.staff))
    return `<barLine xml:id="${id}" form="${RIGHT[line.barline]}"${length}/>`
  }

  private switchesBetween(
    from = -Infinity,
    to: Tick,
    measure: Measure,
    { first, staff }: Layer,
  ): string {
    return switchesOn(measure, staff)
      .filter(({ tick }) => tick > from && tick <= to)
      .map((each) => {
        const was = clefAt(measure, staff, each.tick - 1)
        const id = switchedClefId(this.index, this.number(staff), each.tick)
        const clef =
          was === each.clef
            ? ''
            : first
              ? `<clef xml:id="${id}" ${clefAttrs(each.clef, '')}/>`
              : `<clef sameas="#${id}"/>`
        return first ? `${clef}${this.switchedKey(measure, staff, each)}` : clef
      })
      .join('')
  }

  private switchedKey(measure: Measure, staff: StaffId, { tick, clef }: InstrumentSwitch): string {
    const key = measure.key ?? this.score.key
    const fifthsAt = (at: Tick) =>
      keySignature(transposedKey(key, writtenTransposition(this.score, measure, staff, at)))
    const [from, to] = [fifthsAt(tick - 1), fifthsAt(tick)]
    if (from === to) return ''
    const naturals =
      to === 0 && cancels(this.options.style, from, to)
        ? `<keySig>${signaturePlaces(from, clef)
            .map((loc) => `<keyAccid loc="${loc}" accid="n"/>`)
            .join('')}</keySig>`
        : ''
    return `${naturals}<keySig sig="${keySig(to)}"/>`
  }

  private controlsOf(at: number | undefined, controls: string[]): string[] {
    return at === undefined || at === this.index ? controls : this.spansFrom(at)
  }

  private carryTies() {
    for (const staff of this.staves) {
      const open: CarriedTie[] = []
      for (const [layer, tied] of this.tied) {
        if (!layer.startsWith(`${staff} `)) continue
        for (const [midi, id] of tied) open.push({ layer, midi, id })
        tied.clear()
      }
      this.carried.set(staff, open)
    }
  }

  private carriedInto({ staff, key }: Layer, { midi, continues }: WrittenNote): string | undefined {
    const open = this.carried.get(staff) ?? []
    const own = open.findIndex((tie) => tie.midi === midi && tie.layer === key)
    const at = own < 0 && continues ? open.findIndex((tie) => tie.midi === midi) : own
    return at < 0 ? undefined : open.splice(at, 1)[0]?.id
  }

  private get firstBar() {
    return this.options.bars?.from ?? 0
  }

  private get barsEnd() {
    return this.options.bars?.to ?? this.score.measures.length
  }

  private tie(id: string, staff: StaffId, ends: string, { side, dashed, lift }: TieLook): string {
    const raised = lift.head || lift.tail ? ` type="lift-${lift.head}_${lift.tail}"` : ''
    return `<tie xml:id="${id}" staff="${this.number(staff)}" ${ends}${side ? ` curvedir="${side}"` : ''}${dashed ? ' lform="dashed"' : ''}${raised}/>`
  }

  private tiesToNextLine(measure: Measure, controls: string[]) {
    const arrives = measure.startTick + measure.ticks
    const end = this.stamp(arrives)
    for (const [staff, open] of this.carried)
      for (const { midi, id: from } of open) {
        const start = this.tieStarts.get(from)
        if (!start) continue
        const { head, tail } = liftOf(start.marks, midi, arrives - start.tick)
        this.controlsOf(start.bar, controls).push(
          this.tie(
            markId(staff, arrives, start.layer, `tie${midi}`),
            staff,
            `startid="#${from}" tstamp2="0m+${end}"`,
            { ...start, lift: { head, tail: (head + tail) / 2 } },
          ),
        )
      }
  }

  private rest(
    event: RestEvent,
    layer: Layer,
    controls: string[],
    bar?: { readonly place: string },
  ): string {
    const { staff, n } = layer
    this.tied.get(layer.key)?.clear()
    const id = restId(staff, event.tick, n, event.hidden)
    this.spanEnds(id, controls)
    if (event.marks)
      this.drawn(
        event.marks,
        { id, tick: event.tick },
        layer,
        controls,
        this.stamp(event.tick + ticksOf(event.duration, this.score.meter)),
      )
    if (bar) return `<mRest xml:id="${id}"${bar.place}/>`
    if (event.consolidated) return `<space xml:id="${id}" ${durationAttrs(event.duration)}/>`
    return `<rest xml:id="${id}" ${durationAttrs(event.duration)}${event.hidden ? ' type="hidden"' : ''}/>`
  }

  private restUnderCues(voices: readonly ScoreVoice[], staff: StaffId): string {
    const cues = voices.filter((voice) => voice.cue)
    if (cues.length < 2) return ''
    const stems = cues
      .filter(({ stem }) => stem === 'down')
      .flatMap(({ events }) =>
        events.flatMap((event) =>
          event.kind === 'notes'
            ? event.notes.map(
                ({ spelled, octave }) =>
                  this.locOf(staff, event.tick, spelled.letter, octave) - CUE_STEM,
              )
            : [],
        ),
      )
    const lowest = Math.min(MIDDLE_LINE, ...stems) - REST_CLEAR
    return ` loc="${2 * Math.floor(lowest / 2)}"`
  }

  private locOf(staff: StaffId, tick: Tick, letter: Letter, octave: number): number {
    const clef = clefAt(this.score.measures[this.index] ?? {}, staff, tick)
    return octave * 7 + letterIndex(letter) - topLineStep(clef) + TOP_LINE
  }

  private placed(staff: StaffId, tick: Tick, letter: Letter, octave: number): string {
    const clef = clefAt(this.score.measures[this.index] ?? {}, staff, tick)
    if (CLEF_FORMS[clef].shape !== 'percussion') return ''
    return `loc="${this.locOf(staff, tick, letter, octave)}"`
  }

  private laterFingers(event: NotesEvent, layer: Layer, side: string): string[] {
    const measure = this.score.measures[this.index]
    if (!measure) return []
    const unitTicks = ticksOf({ value: measure.time.unit, dots: 0 }, this.score.meter)
    return event.notes.flatMap(({ fingerLater, fingerMarks, fingerMarked, into = 0 }, i) => {
      if (fingerLater?.at === undefined || !(this.options.fingers || fingerMarked)) return []
      const id = markId(layer.staff, event.tick - into, layer.n, `finger${i}-later`)
      const beat = 1 + (fingerLater.at - measure.startTick) / unitTicks
      return [
        `<fing xml:id="${id}" type="later${side === 'below' ? ' under' : ''}" staff="${this.number(layer.staff)}" tstamp="${beat}" place="${side}">${bracketedFinger(String(fingerLater.to), fingerMarks)}</fing>`,
      ]
    })
  }

  private event(
    event: ScoreEvent,
    layer: Layer,
    stem: string,
    controls: string[],
    splitsBeam = false,
  ): string {
    if (event.kind === 'rest') return this.rest(event, layer, controls)
    const { staff, n: inLayer } = layer
    const tied = this.tied.get(layer.key) ?? new Map<number, string>()
    this.tied.set(layer.key, tied)
    const marks = event.marks
    const stemmed = `${marks?.stem ? ` stem.dir="${marks.stem}"` : stem}${marks?.offset?.stem?.y ? ` stem.len="${STEM_LENGTH + marks.offset.stem.y}"` : ''}${marks?.noStem && marks.slash !== 'beat' ? ' stem.visible="false"' : ''}`
    const sounded = `${durationAttrs(event.duration)}${stemmed}${tremolo(marks?.ornament)}${splitsBeam ? ' breaksec="1"' : ''}`
    const artics =
      articsOf(marks, staff, event.tick, inLayer) +
      (event.ends ? articsOf(event.ends.marks, staff, event.ends.tick, inLayer) : '')
    const single = event.notes.length === 1
    const id = single ? noteId(staff, event.tick, inLayer, 0) : chordId(staff, event.tick, inLayer)
    const below = staff === 'bass'
    const inside = artics + (layer.verses?.get(event.tick) ?? '')
    const side = below ? 'below' : 'above'
    const fingerings = event.notes.flatMap((written, i) =>
      (this.options.fingers || written.fingerMarked) && written.finger !== undefined
        ? [
            `<fing xml:id="${markId(staff, event.tick, inLayer, `finger${i}`)}"${fingerTypes(written.fingerMarks?.fingerLook === 'underline' && 'underlined')} startid="#${id}" place="${side}">${fingerSaid(written)}</fing>`,
          ]
        : [],
    )
    controls.push(
      ...(below ? fingerings.toReversed() : fingerings),
      ...this.laterFingers(event, layer, side),
    )
    const notes = event.notes.map((written, i) => {
      const headId = noteId(staff, event.tick, inLayer, i)
      const from = tied.get(written.midi) ?? this.carriedInto(layer, written)
      tied.delete(written.midi)
      const into = written.into ?? 0
      const start = from === undefined ? undefined : this.tieStarts.get(from)
      const side = marks?.tieSide ?? start?.side
      const dashed = marks?.tieDashed ?? start?.dashed
      const id = markId(staff, event.tick, inLayer, `tie${written.midi}`)
      const lift = liftOf(marks, written.midi, into)
      if (start)
        this.controlsOf(start.bar, controls).push(
          this.tie(id, staff, `startid="#${from}" endid="#${headId}"`, { ...start, lift }),
        )
      else if (marks?.tieIn || (written.continues && this.index === this.firstBar))
        controls.push(
          this.tie(id, staff, `tstamp="0" endid="#${headId}"`, {
            side,
            dashed,
            lift: { ...lift, head: (lift.head + lift.tail) / 2 },
          }),
        )
      if (written.tie) {
        tied.set(written.midi, headId)
        this.tieStarts.set(headId, {
          bar: this.index,
          layer: inLayer,
          tick: event.tick - into,
          marks,
          side,
          dashed,
        })
      }
      const accid = accidOf(written.spelled, marks?.noAccid ? { accidental: null } : written)
      const types = [
        written.role && `role-${written.role}`,
        marks?.ink && `ink-${marks.ink}`,
        marks?.head === 'square-bracketed' && marks.head,
      ]
        .filter(Boolean)
        .join(' ')
      const attrs = [
        `xml:id="${headId}"`,
        `pname="${written.spelled.letter.toLowerCase()}"`,
        `oct="${written.octave}"`,
        marks?.natural && Math.abs(written.spelled.accidental) === 1
          ? `accid="${written.spelled.accidental > 0 ? 'ns' : 'nf'}"`
          : marks?.microtone
            ? `accid="${MICROTONE_ACCID[marks.microtone]}"`
            : marks?.quarter
              ? `accid="${QUARTER_ACCID[this.options.style?.quarterTones ?? 'stein'][written.spelled.accidental][marks.quarter]}"`
              : accid.attr,
        single ? sounded : '',
        marks?.head ? ` ${HEAD_ATTRIBUTE[marks.head]}` : '',
        marks?.cue ? 'cue="true"' : '',
        marks?.noHead ? 'head.visible="false"' : '',
        marks?.slash
          ? `head.shape="slash" loc="4"${marks.slash === 'beat' ? ' stem.visible="false"' : ''}`
          : this.placed(
              written.cross ? crossedStaff(staff, written.cross) : staff,
              event.tick,
              written.spelled.letter,
              written.octave,
            ),
        written.cross ? `staff="${this.number(crossedStaff(staff, written.cross))}"` : '',
        types ? `type="${types}"` : '',
        written.role ? 'head.fill="solid"' : '',
      ].filter(Boolean)
      const within = (isMicrotonal(marks) ? '' : accid.element) + (single ? inside : '')
      return `<note ${attrs.join(' ')}${within ? `>${within}</note>` : '/>'}`
    })
    const length = ticksOf(event.duration, this.score.meter)
    const after = this.stamp(event.tick + length)
    this.marks(marks, { id, tick: event.tick }, layer, controls, after)
    if (event.ends) {
      const held = { id, tick: event.ends.tick }
      this.holds(event.ends.marks, held, layer, controls, after)
      this.slide(event.ends.marks, held, this.openIn(layer))
    }
    for (const { tick, marks: held } of event.within ?? []) {
      const ref = `tstamp="${this.stamp(tick)}"`
      this.beatSigns(held, tick, ref, layer, controls)
      this.beatWords(held, tick, ref, layer, controls)
    }
    const graces = (marks?.grace ?? [])
      .map((grace, i) => {
        const { letter } = grace.spelled
        const octave = graceOctave(grace, marks)
        const accid = accidOf(grace.spelled, event.graceSigns?.[i] ?? { accidental: null })
        const attrs = [
          `xml:id="${graceId(staff, event.tick, inLayer, i)}"`,
          `grace="${grace.appoggiatura ? 'acc' : 'unacc'}"`,
          'dur="8"',
          grace.appoggiatura ? '' : 'stem.mod="1slash"',
          `pname="${letter.toLowerCase()}"`,
          `oct="${octave}"`,
          this.placed(staff, event.tick, letter, octave),
          accid.attr,
        ].filter(Boolean)
        return `<note ${attrs.join(' ')}${accid.element ? `>${accid.element}</note>` : '/>'}`
      })
      .join('')
    return (
      graces +
      (single
        ? (notes[0] ?? '')
        : `<chord xml:id="${id}" ${sounded}>${notes.join('')}${inside}</chord>`)
    )
  }

  private versesOf(voices: readonly ScoreVoice[], staff: StaffId): Map<Tick, string>[] {
    const own = voices.map((voice, v) => {
      const layer = layerOf(staff, voice, v)
      const place = this.lyricsPlace(staff, voice, voice.lyrics)
      const written = new Map<Tick, string>()
      for (const event of voice.events) {
        if (event.kind !== 'notes') continue
        const words = event.lyrics
          ? this.verses(event.lyrics, layer, place, (verse) =>
              verseId(staff, event.tick, layer.n, verse),
            )
          : ''
        const verses = words + this.heldLines(event, layer, place)
        if (verses) written.set(event.tick, verses)
      }
      return written
    })
    const [upper, ...lower] = own
    if (!upper || upper.size > 0 || voices[1]?.lyrics !== 'below') return own
    for (const event of voices[0]?.events ?? []) {
      const shared =
        event.kind === 'notes' ? lower.flatMap((each) => each.get(event.tick) ?? []) : []
      if (shared.length === 0) continue
      upper.set(event.tick, shared.join(''))
      for (const each of lower) each.delete(event.tick)
    }
    return own
  }

  private heldLines(event: NotesEvent, layer: Layer, place: LyricsPlace): string {
    const first = this.verseLines.above(`${layer.staff} ${place}`, layer.key) + 1
    const own = [...this.held].flatMap(([key, line]) => {
      const verse = Number(key.slice(layer.key.length + 1))
      return key.startsWith(`${layer.key} `) ? [{ key, verse, line }] : []
    })
    const lines = own.flatMap(({ key, verse, line: { notes, drawn } }) => {
      const sings = (event.lyrics?.[verse] ?? null) !== null
      const ends = sings || (notes === 0 && isStruck(event))
      if (ends) this.held.delete(key)
      else this.held.set(key, { notes: isStruck(event) ? notes - 1 : notes, drawn: true })
      if (sings || (drawn && !ends)) return []
      const syllable = ends ? '<syl/>' : `<syl con="u">${HELD_ON}</syl>`
      return [
        `<verse n="${first + verse}"${place === 'above' ? ' place="above"' : ''}>${syllable}</verse>`,
      ]
    })
    for (const [verse, syllable] of (event.lyrics ?? []).entries())
      if (syllable && syllable.held > 0 && !syllable.hyphen)
        this.held.set(`${layer.key} ${verse}`, { notes: syllable.held, drawn: true })
    return lines.join('')
  }

  private verseLinesFrom(first: number) {
    const next = this.options.systemStarts?.find((start) => start > first) ?? this.barsEnd
    return verseLines(
      this.score.measures.slice(first, next).flatMap((measure, bar) =>
        this.staves.flatMap((staff) =>
          (measure.staves[staff] ?? []).flatMap((voice, v) => {
            const verses = voice.events.map((event) =>
              event.kind === 'notes' ? (event.lyrics?.length ?? 0) : 0,
            )
            const most = verses.reduce((lines, each) => Math.max(lines, each), 0)
            return voice.lyrics && most > 0
              ? [
                  {
                    bar,
                    row: `${staff} ${this.lyricsPlace(staff, voice, voice.lyrics)}`,
                    voice: layerOf(staff, voice, v).key,
                    verses: most,
                  },
                ]
              : []
          }),
        ),
      ),
    )
  }

  private verseNumber(staff: StaffId, sung: string, verse: number): number | null {
    const { verseNumbers = 'start', translations = [] } = this.options.style ?? {}
    const key = `${sung} ${verse}`
    const lines = this.lines[staff]
    if (verseNumbers === 'never' || this.numbered.has(key)) return null
    this.numbered.add(key)
    if (verseNumbers === 'start' && lines?.begun.includes(verse)) return null
    return verseNumber(lines, verse, translations)
  }

  private verses(
    lyrics: NoteLyrics,
    layer: Layer,
    place: LyricsPlace,
    idOf: (verse: number) => string,
  ): string {
    const above = place === 'above'
    const sung = layer.lyrics ? layer.key : `${layer.staff} ${place}`
    const translations = this.options.style?.translations ?? []
    const row = `${layer.staff} ${place}`
    const line = this.verseLines.above(row, layer.key)
    const last = Math.max(line + lyrics.length, this.verseLines.in(row))
    const freeLine = above || layer.staff === this.staves.at(-1) ? '' : `<verse n="${last + 1}"/>`
    const written = lyrics
      .map((syllable, verse) => {
        if (!syllable) return ''
        const open = this.words.get(`${sung} ${verse}`) ?? false
        this.words.set(`${sung} ${verse}`, syllable.hyphen)
        const wordpos = open ? (syllable.hyphen ? 'm' : 't') : syllable.hyphen ? 'i' : null
        const con = syllable.hyphen ? 'd' : syllable.held > 0 ? 'u' : null
        const attrs = [wordpos ? ` wordpos="${wordpos}"` : '', con ? ` con="${con}"` : ''].join('')
        const number = syllable.chorus ? null : this.verseNumber(layer.staff, sung, verse)
        const [, typed, said] = TYPED_NUMBER.exec(syllable.text) ?? []
        const shown = typed ?? number
        const label = shown === null ? '' : `<label>${shown}.</label>`
        const look = this.looks.lyrics
        const italic = look.italic || syllable.chorus || translations.includes(verse + 1)
        return `<verse xml:id="${idOf(verse)}" n="${line + verse + 1}"${syllable.hyphen ? ' type="joined"' : ''}${above ? ' place="above"' : ''}>${label}<syl${attrs}${faceAttrs({ ...look, italic })}>${escapeXml(said ?? syllable.text)}</syl></verse>`
      })
      .join('')
    return written && written + freeLine
  }

  private get openingTempo() {
    return {
      words: this.score.tempoText,
      upTo: this.score.tempoTo,
      flags: tempoFlagsOf(this.options.tempoLook ?? 'mark'),
    }
  }

  private openingLine(measure: Measure, index: number, top: number): string {
    const scale = Math.round(textScale(pageTextOf(this.options.styles ?? []), 'tempo') * 100)
    const said = [
      measure.heading ? `<rend fontweight="bold">${escapeXml(measure.heading)}</rend>` : '',
      measure.tempo === undefined || this.options.tempoLook === 'hidden'
        ? ''
        : `<rend fontweight="normal" fontsize="${scale}%">${this.tempoWords(measure.tempo, this.openingTempo)}</rend>`,
    ].filter(Boolean)
    return `<reh xml:id="${changeLabelId(index, 'heading', 0)}" staff="${top}" tstamp="${AFTER_BARLINE}" place="above"><rend halign="left">${said.join(NO_BREAK_SPACE)}</rend></reh>`
  }

  private tempoWords(tempo: number, said: TempoSaid): string {
    const unit = this.score.tempoUnit ?? beatUnit(this.score.meter)
    const { before, after } = aroundTempo(said.flags)
    const metronome = regular(
      `${before}${unitNote(unit)} = ${tempoRange(tempo, said.upTo, unit, this.score.meter)}${after}`,
    )
    return said.words && said.flags.wordOnly
      ? facedText(said.words, this.looks.tempo)
      : `${words(said.words, this.looks.tempo)}${metronome}`
  }

  private tempo(tempo: number, placed: string, said: TempoSaid): string {
    const unit = this.score.tempoUnit ?? beatUnit(this.score.meter)
    const mark = tempoMark(tempo, unit, this.score.meter)
    const dots = unit.endsWith('.') ? ' mm.dots="1"' : ''
    return `<tempo ${placed} mm="${mark}" mm.unit="${unit.replace('.', '')}"${dots} place="above">${this.tempoWords(tempo, said)}</tempo>`
  }

  private tempoChange(change: TempoChange, time: TimeSignature, placed: string): string {
    const unit = change.unit ?? beatUnit(meterOfTime(time) ?? this.score.meter)
    const dots = unit.endsWith('.') ? ' mm.dots="1"' : ''
    const said = change.text ?? (change.word && (tempoTermOf(change.word)?.text ?? change.word))
    const { before, after } = aroundTempo(change)
    const metronome = regular(
      `${before}${unitNote(unit)} = ${marksRange(change.tempo, change.to)}${after}`,
    )
    const inside =
      said && change.wordOnly
        ? facedText(said, this.looks.tempo)
        : `${words(said, this.looks.tempo)}${metronome}`
    return `<tempo ${placed} mm="${change.tempo}" mm.unit="${unit.replace('.', '')}"${dots} place="above" vo="${TEMPO_LIFT}vu">${inside}</tempo>`
  }

  private openIn(layer: Layer): Open {
    const open = this.open.get(layer.key) ?? { layer }
    this.open.set(layer.key, open)
    return open
  }

  private slide({ glissando, offset }: NoteMarks, at: Opened, open: Open) {
    if (!glissando) return
    const { x: ho, y: vo } = offsetOfPart(offset, 'glissando')
    open.gliss = { ...at, measure: this.index, ho, vo, wavy: glissando === 'wavy' }
  }

  private marks(
    marks: NoteMarks | undefined,
    at: Opened,
    layer: Layer,
    controls: string[],
    after: number,
  ) {
    const open = this.openIn(layer)
    const { staff } = layer
    const { id } = at
    const n = this.number(staff)
    const markOf = (from: Opened, kind: string) => markId(staff, from.tick, layer.n, kind)
    this.closeLines(open, marks)
    if (open.gliss) {
      this.controlsOf(open.gliss.measure, controls).push(
        `<gliss xml:id="${markOf(open.gliss, 'glissando')}"${open.gliss.vo ? ` vo="${open.gliss.vo}"` : ''}${open.gliss.ho ? ` ho="${open.gliss.ho}"` : ''}${open.gliss.wavy ? ' type="wavy"' : ''} staff="${n}" startid="#${open.gliss.id}" endid="#${id}"/>`,
      )
      open.gliss = undefined
    }
    if (marks) this.slide(marks, at, open)
    if (marks?.octave) {
      if (open.octave) open.octave.last = id
      else
        open.octave = {
          ...at,
          line: marks.octave,
          measure: this.index,
          last: id,
          ...(marks.offset?.octave?.y ? { vo: marks.offset.octave.y } : {}),
          ...(marks.offset?.octave?.x ? { ho: marks.offset.octave.x } : {}),
        }
    }
    if (marks?.bracket) {
      if (open.bracket) open.bracket.last = id
      else
        open.bracket = {
          ...at,
          line: marks.bracket,
          ...(marks.lineWords ? { words: marks.lineWords } : {}),
          ...(marks.lineWordsAt ? { wordsAt: marks.lineWordsAt } : {}),
          measure: this.index,
          last: id,
          ...(marks.offset?.bracket?.y ? { vo: marks.offset.bracket.y } : {}),
          ...(marks.offset?.bracket?.x ? { ho: marks.offset.bracket.x } : {}),
        }
    }
    this.spanEnds(id, controls)
    if (marks) this.drawn(marks, at, layer, controls, after)
  }

  private spanEnds(id: string, controls: string[]) {
    const ending = this.spanned.byEnd.get(id) ?? []
    const at = (planned: PlannedSpan) =>
      spanElement(
        planned,
        this.number(planned.span.staff),
        `startid="#${planned.start?.id}" endid="#${planned.end}"`,
        this.overWords(planned.span.staff, planned.first, planned.last),
      )
    for (const planned of ending)
      if (planned.span.kind !== 'hairpin')
        this.controlsOf(planned.first, controls).push(at(planned))
    for (const planned of ending)
      if (planned.span.kind === 'hairpin')
        this.controlsOf(planned.first, controls).push(at(planned))
    for (const planned of this.spanned.byStart.get(id) ?? []) {
      const qualifier = qualifierElement(
        planned,
        this.number(planned.span.staff),
        `startid="#${id}"`,
        this.overWords(planned.span.staff, planned.first, planned.last),
      )
      if (qualifier) controls.push(qualifier)
    }
  }

  private looseSpans(index: number): string[] {
    return (this.spanned.loose.get(index) ?? []).flatMap((planned) => {
      const n = this.number(planned.span.staff)
      const ends = looseEnds(planned)
      const qualifier =
        planned.start || startsBefore(planned)
          ? null
          : qualifierElement(
              planned,
              n,
              `tstamp="${planned.stamps.from}"`,
              this.overWords(planned.span.staff, planned.first, planned.last),
            )
      return [
        spanElement(
          planned,
          n,
          ends,
          this.overWords(planned.span.staff, planned.first, planned.last),
        ),
        ...(qualifier ? [qualifier] : []),
      ]
    })
  }

  private dynamicIsNew(marks: NoteMarks, staff: StaffId, tick: Tick): boolean {
    if (marks.dynamicVoice) return true
    const key = `${staff} ${tick} ${dynamicText(marks)}`
    if (this.dynamics.has(key)) return false
    this.dynamics.add(key)
    return true
  }

  private holds(marks: NoteMarks, at: Opened, layer: Layer, controls: string[], after: number) {
    const { staff } = layer
    const n = this.number(staff)
    const own = (kind: string) => ownAttrs(marks, staff, at.tick, layer.n, kind)
    const above = layer.up ?? staff !== 'bass'
    const fermata = fermataOf(marks.articulations)
    if (fermata)
      controls.push(
        `<fermata ${own(fermata)} staff="${n}" startid="#${at.id}" place="${above ? 'above' : 'below'}"${fermataLook(fermata, above)}/>`,
      )
    const breath = breathOf(marks.articulations)
    if (breath)
      controls.push(
        `<breath ${own(breath)} staff="${n}" tstamp="${after}"${BREATH_GLYPH[breath]}/>`,
      )
    const caesura = caesuraOf(marks.articulations)
    if (caesura)
      controls.push(
        `<caesura ${own(caesura)} staff="${n}" tstamp="${after}"${CAESURA_GLYPH[caesura]}/>`,
      )
  }

  private beatSigns(marks: NoteMarks, tick: Tick, ref: string, layer: Layer, controls: string[]) {
    const { staff } = layer
    const n = this.number(staff)
    const own = (kind: string) => ownAttrs(marks, staff, tick, layer.n, kind)
    const above = staff !== 'bass'
    if (marks.dynamic && this.dynamicIsNew(marks, staff, tick))
      controls.push(
        `<dynam ${own('dynamic')}${marks.markSize ? ` type="size-${marks.markSize}"` : ''} staff="${n}" ${ref} place="${(layer.up && marks.dynamicVoice) || this.overWords(staff, this.index) ? 'above' : 'below'}">${dynamicText(marks.dynamicWords ? { ...marks, dynamicWords: escapeXml(marks.dynamicWords) } : marks, UPRIGHT_BRACKETS)}</dynam>`,
      )
    const glyph = marks.expression && expressionGlyph(marks.expression)
    if (glyph)
      controls.push(
        `<dir ${own('expression')} type="smufl-${glyph}" staff="${n}" ${ref} place="above"><rend>\u00a0</rend></dir>`,
      )
    else if (marks.expression)
      controls.push(
        `<dir ${own('expression')} staff="${n}" ${ref} place="${above ? 'above' : 'below'}"><rend fontstyle="${isUprightExpression(marks.expression) ? 'normal' : 'italic'}">${escapeXml(expressionText(marks))}</rend></dir>`,
      )
  }

  private figures(own: string, ref: string, rows: readonly string[]): string {
    const staff = this.staves.includes('bass') ? this.number('bass') : this.staves.length
    return `<harm ${own} staff="${staff}" ${ref} place="below"><fb>${rows
      .map((figure) => `<f>${escapeXml(figure)}</f>`)
      .join('')}</fb></harm>`
  }

  private rowsAt(tick: Tick, printed: readonly PrintedFigure[]): readonly number[] {
    const drawn = (this.score.suspensions ?? []).filter(({ staff }) => this.staves.includes(staff))
    return figureRowsAt(drawn, tick, printed.length)
  }

  private suspended(
    own: string,
    ref: string,
    printed: readonly PrintedFigure[],
    tick: Tick,
  ): string {
    const rows = this.rowsAt(tick, printed)
    const held = printed.flatMap(({ resolution }, at) =>
      resolution === undefined ? [] : [suspendedRow(rows[at] ?? at)],
    )
    return this.figures(
      `${own}${typed(...held)}`,
      ref,
      inRows(
        printed.map(({ figure }) => figure),
        rows,
        '',
      ),
    )
  }

  private opensSystem(index: number): boolean {
    return index === this.firstBar || this.options.systemStarts?.includes(index) === true
  }

  private resolutionIdOf({ staff, voice, from, to }: ScoreSuspension): string {
    const opens = this.score.measures[0]?.startTick ?? 0
    return resolutionId({ staff, from, to, voice: voiceOf({ voice }) }, from < opens)
  }

  private suspensionsHeld({ startTick }: Measure, index: number): string[] {
    const next = this.options.systemStarts?.find((start) => start > index) ?? this.barsEnd
    const before = this.score.measures[Math.min(next, this.barsEnd) - 1]
    const end = before ? before.startTick + before.ticks : startTick
    return (this.score.suspensions ?? [])
      .filter(({ staff, from, to }) => this.staves.includes(staff) && from < startTick && to >= end)
      .map((suspension) => {
        const printed = printedFigures(suspension.figures)
        const resolved = printed.map(({ resolution = '' }) => resolution)
        const rows = this.rowsAt(suspension.from, printed)
        const held = printed.flatMap(({ resolution }, at) =>
          resolution === undefined ? [] : [suspendedRow(rows[at] ?? at)],
        )
        return this.figures(
          typed(SUSPENSION_HELD, `id-${this.resolutionIdOf(suspension)}`, ...held).trimStart(),
          'tstamp="1"',
          inRows(resolved, rows, ''),
        )
      })
  }

  private resolutions(measure: Measure): string[] {
    const { startTick, ticks } = measure
    return (this.score.suspensions ?? [])
      .filter(
        ({ staff, to }) => this.staves.includes(staff) && to >= startTick && to < startTick + ticks,
      )
      .map((suspension) => {
        const { from, to, figures, offset } = suspension
        const { x, y } = offsetOfPart(offset, 'figures')
        const printed = printedFigures(figures)
        const id = this.resolutionIdOf(suspension)
        return this.figures(
          `xml:id="${id}" type="${RESOLUTION}"${y ? ` vo="${y}"` : ''}${x ? ` ho="${x}"` : ''}`,
          `tstamp="${this.stamp(to)}"`,
          inRows(
            printed.map(({ resolution = '' }) => resolution),
            this.rowsAt(from, printed),
            '',
          ),
        )
      })
  }

  private beatWords(marks: NoteMarks, tick: Tick, ref: string, layer: Layer, controls: string[]) {
    const { staff } = layer
    const n = this.number(staff)
    const own = (kind: string) => ownAttrs(marks, staff, tick, layer.n, kind)
    if (marks.tempoEquation)
      controls.push(
        `<tempo ${own('tempoEquation')} staff="${n}" ${ref} place="above">${tempoEquationSaid(marks.tempoEquation)}</tempo>`,
      )
    if (marks.swing)
      controls.push(
        `<dir ${own('swing')} staff="${n}" ${ref} place="above"><rend fontweight="bold">${escapeXml(SWING_TEXT[marks.swing])}</rend></dir>`,
      )
    if (marks.numeral)
      controls.push(
        `<harm ${own('numeral')} staff="${n}" ${ref} place="below">${escapeXml(marks.numeral)}</harm>`,
      )
    if (marks.nashville)
      controls.push(
        `<harm ${own('nashville')} staff="${n}" ${ref} place="below">${escapeXml(marks.nashville)}</harm>`,
      )
    if (marks.figures)
      controls.push(this.suspended(own('figures'), ref, printedFigures(marks.figures), tick))
    if (marks.text) {
      const styled = styledStaffText(
        { text: marks.text, textStyle: marks.textStyle, textRuns: marks.textRuns },
        this.options.styles ?? [],
        markId(staff, tick, layer.n, 'text'),
      )
      controls.push(
        `<dir ${own('text')}${typed(
          marks.textErase && 'erase',
          ...styled.kinds,
          marks.markSize && `size-${marks.markSize}`,
        )} staff="${marks.textSystem ? 1 : n}" ${ref} place="${marks.textBelow ? 'below' : 'above'}">${boxed(styled.xml, marks.textBox ?? (styled.border || undefined))}</dir>`,
      )
    }
  }

  private drawn(marks: NoteMarks, at: Opened, layer: Layer, controls: string[], after: number) {
    const { staff } = layer
    const { id, tick } = at
    const n = this.number(staff)
    const ref = `startid="#${id}"`
    const own = (kind: string) => ownAttrs(marks, staff, tick, layer.n, kind)
    this.beatSigns(marks, tick, ref, layer, controls)
    this.holds(marks, at, layer, controls, after)
    if (marks.laissezVibrer)
      controls.push(
        `<lv ${own('lv')} staff="${n}" ${ref} tstamp2="0m+${Math.min(after, this.stamp(tick) + 0.5)}"/>`,
      )
    if (marks.arpeggio)
      controls.push(
        `<arpeg ${own('arpeggio')} staff="${n}" plist="#${id}"${marks.arpeggio === true ? '' : marks.arpeggio === 'curved' ? ' order="nonarp" type="curved"' : ` order="${marks.arpeggio}"`}/>`,
      )
    if (marks.upright && UPRIGHT_LOOKS[marks.upright].side === 'left')
      controls.push(
        `<arpeg ${own('upright-room')} staff="${n}" plist="#${id}" order="nonarp" type="${marks.upright}"/>`,
      )
    this.beatWords(marks, tick, ref, layer, controls)
    const upper = marks.trillAccidental ? ` accidupper="${TRILL_ACCID[marks.trillAccidental]}"` : ''
    const ornament = ornamentOf(marks.ornament, n, `${own('ornament')} ${ref}${upper}`)
    if (ornament) controls.push(ornament)
  }
}

const tremolo = (ornament: Ornament | undefined) => {
  const strokes = tremoloStrokes(ornament)
  return strokes ? ` stem.mod="${strokes}slash"` : ornament === 'buzz-roll' ? ' stem.mod="z"' : ''
}

function ornamentOf(ornament: Ornament | undefined, staff: number, ref: string): string | null {
  if (ornament && isBaroque(ornament))
    return `<dir type="smufl-${baroqueOrnament(ornament).glyph}" staff="${staff}" ${ref} place="above"><rend>\u00a0</rend></dir>`
  switch (ornament) {
    case 'trill':
      return `<trill staff="${staff}" ${ref}/>`
    case 'mordent':
      return `<mordent staff="${staff}" ${ref} form="upper"/>`
    case 'long-mordent':
      return `<mordent staff="${staff}" ${ref} form="upper" long="true"/>`
    case 'lower-mordent':
      return `<mordent staff="${staff}" ${ref} form="lower"/>`
    case 'turn':
      return `<turn staff="${staff}" ${ref}/>`
    case 'inverted-turn':
      return `<turn staff="${staff}" ${ref} form="lower"/>`
    case 'delayed-turn':
      return `<turn staff="${staff}" ${ref} delayed="true"/>`
    case 'delayed-inverted-turn':
      return `<turn staff="${staff}" ${ref} form="lower" delayed="true"/>`
    case 'slashed-turn':
      return `<dir type="smufl-ornamentTurnSlash" staff="${staff}" ${ref} place="above"><rend>\u00a0</rend></dir>`
    case 'haydn':
      return `<dir type="smufl-ornamentHaydn" staff="${staff}" ${ref} place="above"><rend>\u00a0</rend></dir>`
    case 'schleifer':
      return `<dir type="smufl-ornamentSchleifer" staff="${staff}" ${ref} place="above"><rend>\u00a0</rend></dir>`
    default:
      return null
  }
}
