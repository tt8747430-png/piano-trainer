import { sharedWordsAbove } from './shared-words'
import { joinArpeggios } from './arpeggios'
import {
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
  additiveMeter,
  meterOf,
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
  type OctaveLine,
  type Ornament,
  type MeterChange,
  type TempoChange,
  type TimeSignature,
  beatUnit,
  CLEF_FORMS,
  tempoMark,
  tempoRange,
  SWING_TEXT,
  printedParts,
  lookedSymbol,
  rehearsalLetters,
  type Notehead,
  type QuarterTone,
  type Microtone,
  type ChordPrint,
  type ChordLook,
  tremoloStrokes,
  unitNote,
  qualifiedDynamic,
  type PedalLevel,
  writtenOctave,
  writtenShift,
  tempoTermOf,
  type Tick,
  offsetOfPart,
} from '@/shared/lib/music'
import {
  clefIn,
  writtenTransposition,
  type ChangeLabelKind,
  type Duration,
  crossedStaff,
  isSingleStaff,
  type Measure,
  type Score,
  type ScoreEvent,
  type ScoreVoice,
  type SingleStaff,
  type StaffId,
} from './types'
import { respelledAccidentals, type QuarterToneSigns } from './accidentals'
import { barStartOf, beamedStems, beamPlan, NOTATION_STYLE, type NotationStyle } from './beams'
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
import { runningHeads, type PageHeads } from './running-heads'
import {
  barMarkId,
  clefId,
  changeLabelId,
  chordId,
  featherBeamId,
  graceId,
  layerNumber,
  liftBeamId,
  markId,
  noteId,
  pedalId,
  harmId,
  restId,
  tupletId,
  verseId,
  type BarMarkKind,
} from './ids'
import {
  looseEnds,
  planSpans,
  qualifierElement,
  spanElement,
  stampIn,
  type PlannedSpan,
  type SpanPlan,
} from './span-plan'

const HEAD_ATTRIBUTE: Readonly<Record<Notehead, string>> = {
  cross: 'head.shape="x"',
  diamond: 'head.shape="diamond"',
  slash: 'head.shape="slash"',
  triangle: 'head.shape="isotriangle"',
  square: 'head.shape="square"',
  bracketed: 'head.mod="paren"',
}

const STEM_LENGTH = 7

const layerOpen = (n: number): string => `<layer n="${n}"${n > 1 ? ` type="voice-${n}"` : ''}>`

const PEDAL_LEVEL_SIGNS: Readonly<Record<PedalLevel, string>> = { 0.25: '¼', 0.5: '½', 0.75: '¾' }

interface MeiOptions {
  readonly title?: string
  readonly staves?: readonly StaffId[]
  readonly fingers?: boolean
  readonly chordSymbols?: boolean
  readonly timeBefore?: TimeSignature | undefined
  readonly next?: NextSystem | undefined
  readonly labels?: StaffLabels | undefined
  readonly systemStarts?: readonly number[] | undefined
  readonly bars?: { readonly from: number; readonly to: number } | undefined
  readonly heads?: PageHeads | undefined
  readonly chordPrint?: ChordPrint | undefined
  readonly style?: NotationStyle | undefined
  readonly credits?: HeadCredits | undefined
  readonly styles?: StyleLayers | undefined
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

const FIGURE_SIGNS: Readonly<Record<string, string>> = { '#': '♯', b: '♭', n: '♮' }

const figuresOf = (text: string): string[] =>
  text
    .trim()
    .split(/[\s/]+/)
    .filter(Boolean)
    .map((figure) => figure.replace(/[#bn]/g, (sign) => FIGURE_SIGNS[sign] ?? sign))

const typed = (...kinds: readonly (string | false | undefined)[]): string => {
  const kept = kinds.filter(Boolean)
  return kept.length > 0 ? ` type="${kept.join(' ')}"` : ''
}

export type NextSystem = Pick<Measure, 'key' | 'time' | 'clefs' | 'meterChange' | 'transpositions'>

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
  const piano: readonly StaffId[] = staves.filter((staff) => !isSingleStaff(staff))
  const single = staves.filter(isSingleStaff)
  const from = options.bars?.from ?? 0
  const to = options.bars?.to ?? score.measures.length
  const first = score.measures[from]
  const nameOf = (staff: StaffId) =>
    isSingleStaff(staff) ? labels[staff] : piano.length === 1 ? labels.piano : undefined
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
  const singleDefs = single.flatMap((staff, i) => {
    const above = single[i - 1]
    if (above !== undefined && pairs(above, staff)) return []
    const below = single[i + 1]
    if (!pairs(staff, below) || below === undefined) return [staffDef(staff)]
    const name = labels[staff]
    return [
      `<staffGrp symbol="brace" bar.thru="true">${name ? label(name) : ''}${staffDef(staff, false)}${staffDef(below, false)}</staffGrp>`,
    ]
  })
  const time = first?.time ?? null
  const ahead = timeBefore ?? score.measures[from - 1]?.time
  const continues =
    ahead !== undefined && time !== null && ahead.count === time.count && ahead.unit === time.unit
  const scoreDef = `<scoreDef${score.optimize ? ' optimize="true"' : ''} ${meterAttrs(time, score)}${continues || timeHiddenFrom(score)[from] === true ? ' meter.visible="false"' : ''} key.sig="${keySig(
    keySignature(first?.key ?? score.key),
  )}">${runningHeads(options.heads, options.styles ?? [])}<staffGrp>${singleDefs.join('')}${
    piano.length > 1
      ? `<staffGrp symbol="brace" bar.thru="true">${
          labels.piano === undefined ? '' : label(labels.piano)
        }${piano.map((staff) => staffDef(staff)).join('')}</staffGrp>`
      : piano.length > 0
        ? piano.map((staff) => staffDef(staff)).join('')
        : ''
  }</staffGrp></scoreDef>`

  const writer = new Writer(score, staves, options)
  const hiddenAt = timeHiddenFrom(score)
  const body: (string | (() => string))[] = []
  let ending: Measure | undefined
  for (let index = from; index < to; index += 1) {
    const measure = score.measures[index]
    if (!measure) continue
    if (!sameEnding(measure, ending)) {
      if (ending?.ending !== undefined) body.push('</ending>')
      if (measure.ending !== undefined)
        body.push(
          `<ending xml:id="${barMarkId(index, 'ending')}" n="${endingToken(measure)}" label="${endingLabel(measure)}">`,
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
      body.push(
        keys
          ? `<scoreDef${changes}><staffGrp>${keys}</staffGrp></scoreDef>`
          : `<scoreDef${changes}/>`,
      )
    const resting = restRun(score.measures, index)
    if (index > from && options.systemStarts?.includes(index)) body.push('<sb/>')
    body.push(writer.measure(measure, index, resting))
    index += Math.max(resting - 1, 0)
  }
  if (ending !== undefined) body.push('</ending>')
  const last = score.measures.at(-1)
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
  const { shape, line, octaves } = CLEF_FORMS[clef]
  const dis =
    octaves === 0
      ? ''
      : ` ${prefix}dis="${Math.abs(octaves) === 2 ? 15 : 8}" ${prefix}dis.place="${octaves > 0 ? 'above' : 'below'}"`
  return `${prefix}shape="${shape}" ${prefix}line="${line}"${dis}`
}

const meterAttrs = (
  time: TimeSignature | null,
  score: Pick<Score, 'meter' | 'timeSymbol'>,
  change?: MeterChange,
) => {
  const [count = '', unit = ''] = score.meter.split('/')
  const figures = {
    count: time ? (time.parts?.join('+') ?? String(time.count)) : count,
    unit: String(time?.unit ?? unit),
  }
  const meter = meterOf(Number(figures.count), Number(figures.unit))
  const symbol = change ? change.symbol : score.timeSymbol && meter ? meterSymbol(meter) : null
  return `meter.count="${figures.count}" meter.unit="${figures.unit}"${symbol ? ` meter.sym="${symbol}"` : ''}`
}

const cancels = (style: NotationStyle | undefined, from: number, to: number): boolean => {
  const rule = style?.keyCancellation ?? NOTATION_STYLE.keyCancellation
  return from !== 0 && (rule === 'always' || (rule === 'toOpen' && to === 0))
}

export function timeHiddenFrom(score: Score): boolean[] {
  let hidden = score.timeHidden === true
  return score.measures.map((measure) => {
    if (measure.meterChange) hidden = measure.meterChange.hidden === true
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
  const time =
    before.time.count !== measure.time.count ||
    before.time.unit !== measure.time.unit ||
    measure.meterChange?.hidden !== undefined
      ? ` ${meterAttrs(measure.time, score, measure.meterChange)}${hidden ? ' meter.visible="false"' : ''}`
      : ''
  const keyOf = (m: NextSystem) => keySignature(m.key ?? score.key)
  const [from, to] = [keyOf(before), keyOf(measure)]
  const cancel = cancels(style, from, to) ? ' keysig.cancelaccid="before"' : ''
  const key = from !== to ? ` key.sig="${keySig(to)}"${cancel}` : ''
  return `${time}${key}`
}

type KeyPlace = Pick<Measure, 'key' | 'transpositions'>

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
    writtenTransposition(score, measure, staff) !== writtenTransposition(score, before, staff)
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
  const attrs = changedAttrs(
    score,
    next,
    last,
    style,
    next.meterChange ? next.meterChange.hidden === true : hidden,
  )
  const keyed = attrs.includes('key.sig')
  const clefs = staves
    .map((staff, index) => {
      const clef =
        clefIn(last, staff) === clefIn(next, staff) ? '' : ` ${clefAttrs(clefIn(next, staff))}`
      const key = changedStaffKey(score, next, last, staff, keyed)
      return clef || key ? `<staffDef n="${index + 1}"${clef}${key}/>` : ''
    })
    .join('')
  if (!attrs && !clefs) return ''
  const def = clefs
    ? `<scoreDef${attrs}><staffGrp>${clefs}</staffGrp></scoreDef>`
    : `<scoreDef${attrs}/>`
  const empty = staves
    .map((_, index) => `<staff n="${index + 1}"><layer n="1"><mSpace/></layer></staff>`)
    .join('')
  return `<pb/>${def}<measure xml:id="m-next" n="${score.measures.length + 1}">${empty}</measure>`
}

const boxed = (text: string, box?: true): string => (box ? `<rend rend="box">${text}</rend>` : text)

const TRILL_ACCID = { sharp: 's', flat: 'f', natural: 'n' } as const

const fingered = (finger: number, to?: number, cautionary?: true): string => {
  const said = `${finger}${to ? `–${to}` : ''}`
  return cautionary ? `(${said})` : said
}

interface Layer {
  readonly staff: StaffId
  readonly key: string
  readonly n: number
  readonly lyrics?: ScoreVoice['lyrics']
  readonly up?: true
}

const layerOf = (staff: StaffId, voice: ScoreVoice, index: number): Layer => {
  const n = layerNumber(voice, index)
  return {
    staff,
    key: `${staff} ${n}`,
    n,
    ...(voice.lyrics ? { lyrics: voice.lyrics } : {}),
    ...(voice.stem === 'up' ? { up: true } : {}),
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
    readonly measure: number
    readonly vo?: number
    readonly ho?: number
    last: string
  }
  gliss?: Opened & { readonly measure: number; readonly vo: number; readonly ho: number }
}

const BRACKET_FORMS: Readonly<Record<BracketLine, string>> = {
  bracket: 'solid',
  'bracket-dashed': 'dashed',
  'bracket-dotted': 'dotted',
  line: 'solid',
  'line-dashed': 'solid',
  'line-arrow': 'solid',
  'line-dashed-arrow': 'solid',
  'line-wavy': 'solid',
  'trill-line': 'wavy',
}

const bracketLine = (
  staff: number,
  xmlId: string,
  { id, line, last, vo, ho }: Omit<NonNullable<Open['bracket']>, 'measure'>,
) =>
  line === 'trill-line'
    ? `<trill xml:id="${xmlId}" staff="${staff}" startid="#${id}" endid="#${last}" extender="true"${vo ? ` vo="${vo}"` : ''}${ho ? ` ho="${ho}"` : ''}/>`
    : `<bracketSpan xml:id="${xmlId}" staff="${staff}" startid="#${id}" endid="#${last}"${vo ? ` vo="${vo}"` : ''}${ho ? ` ho="${ho}"` : ''} func="analytical" lform="${BRACKET_FORMS[line]}"${line.startsWith('line') ? ` type="${line}"` : ''}/>`

const octaveLine = (
  staff: number,
  xmlId: string,
  { id, line, last, vo, ho }: Omit<NonNullable<Open['octave']>, 'measure'>,
) =>
  `<octave xml:id="${xmlId}" staff="${staff}" startid="#${id}" endid="#${last}"${vo ? ` vo="${vo}"` : ''}${ho ? ` ho="${ho}"` : ''} dis="${line.slice(0, -2)}" dis.place="${line.endsWith('a') ? 'above' : 'below'}"/>`

function restRun(measures: readonly Measure[], index: number): number {
  const drawn = measures[index]?.drawn
  const starts =
    drawn === 'rest' || (drawn === 'restOn' && measures[index - 1]?.drawn === undefined)
  if (!starts) return 0
  let end = index + 1
  while (measures[end]?.drawn === 'restOn') end += 1
  return end - index > 1 ? end - index : 0
}

interface BarSign {
  readonly kind: 'barRepeat' | 'multiRest'
  readonly element: string | null
}

function repeatSign(measures: readonly Measure[], index: number): BarSign | null {
  const measure = measures[index]
  if (measure?.drawn === 'repeat') return { kind: 'barRepeat', element: 'mRpt num.visible="false"' }
  if (measure?.drawn === 'repeat4') {
    const start = [0, 1, 2, 3].find((back) => measures[index - back]?.barRepeat === 4) ?? 0
    return { kind: 'barRepeat', element: start === 0 ? 'multiRpt num="4"' : null }
  }
  if (measure?.drawn !== 'repeat2') return null
  const pair = measure.barRepeat === 2 ? measures[index + 1] : measures[index - 1]
  const first = measure.barRepeat === 2 ? measure : pair
  return pair?.drawn === 'repeat2' && first?.barRepeat === 2
    ? { kind: 'barRepeat', element: 'mRpt2' }
    : null
}

function tremoloPairs(
  events: readonly ScoreEvent[],
): Map<number, { readonly duration: Duration; readonly unit: number }> {
  const pairs = new Map<number, { readonly duration: Duration; readonly unit: number }>()
  events.forEach((event, index) => {
    const next = events[index + 1]
    const strokes = event.kind === 'notes' ? event.marks?.twoNoteTremolo : undefined
    if (!strokes || next?.kind !== 'notes' || pairs.has(index - 1)) return
    const { value, dots, tuplet } = event.duration
    const same = next.duration.value === value && next.duration.dots === 0 && !next.duration.tuplet
    if (!same || dots !== 0 || tuplet || (value !== 4 && value !== 2)) return
    pairs.set(index, { duration: { value: value === 4 ? 2 : 1, dots: 0 }, unit: 4 * 2 ** strokes })
  })
  return pairs
}

function beamOpen(
  events: readonly ScoreEvent[],
  beams: readonly (readonly number[])[],
  index: number,
  layer: Layer,
): string {
  const group = beams.find((each) => each[0] === index) ?? []
  const centred = group.some((at) => {
    const event = events[at]
    return event?.kind === 'notes' && event.marks?.beamCentred
  })
  const place = centred ? ' place="mixed"' : ''
  const marked = group
    .map((at) => events[at])
    .find(
      (event) => event?.kind === 'notes' && (event.marks?.featherAccel || event.marks?.featherRit),
    )
  const first = events[index]
  const tick = first?.tick ?? 0
  const lift = first?.kind === 'notes' ? first.marks?.offset : undefined
  const head = lift?.beamHead?.y ?? 0
  const tail = lift?.beamTail?.y ?? 0
  if (marked?.kind !== 'notes')
    return head || tail
      ? `<beam xml:id="${liftBeamId(layer.staff, tick, layer.n, head, tail)}"${place}>`
      : `<beam${place}>`
  const form = marked.marks?.featherAccel ? 'acc' : 'rit'
  return `<beam xml:id="${featherBeamId(layer.staff, tick, layer.n, form)}" form="${form}"${place}>`
}

const CHANGE_LABEL_STYLE: Readonly<Record<ChangeLabelKind, string | undefined>> = {
  instrument: 'paragraph.instrumentchangelabels',
  warning: 'paragraph.instrumentchangelabels',
  divisi: undefined,
  unison: undefined,
  cue: undefined,
}

function isBarRest(
  events: readonly ScoreEvent[],
  measure: Measure,
  meter: Score['meter'],
): boolean {
  const [first] = events
  if (!first || first.tick !== measure.startTick) return false
  const full = measure.time.count * ticksOf({ value: measure.time.unit, dots: 0 }, meter)
  return (
    measure.ticks === full &&
    events.every(
      (event) =>
        event.kind === 'rest' &&
        !event.hidden &&
        !event.consolidated &&
        event.tupletAt === undefined &&
        (events.length === 1 || !event.marks),
    )
  )
}

const NO_BREAK_SPACE = '\u00a0'

interface TempoSaid {
  readonly words?: string | undefined
  readonly upTo?: number | undefined
  readonly approx?: true | undefined
  readonly textOnly?: true | undefined
}

const OSSIA_CONTROLS = /^<(tie|slur|fing)\s/

const AFTER_BARLINE = 0.01

class Writer {
  private readonly tied = new Map<string, Map<number, string>>()
  private readonly carried = new Map<StaffId, Map<number, string>>()
  private readonly tieSides = new Map<string, CurveSide>()
  private readonly tieDashes = new Set<string>()
  private readonly open = new Map<string, Open>()
  private readonly words = new Map<string, boolean>()
  private readonly numbered = new Set<number>()
  private readonly spans = new Map<number, string[]>()
  private readonly tieStarts = new Map<string, number>()
  private ossiaOnly = false
  private readonly rehearsals: ReadonlyMap<number, string>
  private index = 0
  private stamp: (tick: number) => number = () => 1
  private ossiaWriter: Writer | null = null

  private readonly score: Score
  private readonly staves: readonly StaffId[]
  private readonly options: MeiOptions

  private readonly spanned: SpanPlan
  private readonly sung: ReadonlyMap<StaffId, ReadonlySet<number>>
  private readonly dynamics = new Set<string>()
  private readonly looks: {
    readonly tempo: TextLook
    readonly rehearsal: TextLook
    readonly lyrics: TextLook
    readonly chords: TextLook
  }

  constructor(score: Score, staves: readonly StaffId[], options: MeiOptions, ossia = false) {
    this.score = score
    this.staves = staves
    this.options = options
    this.rehearsals = rehearsalLetters(score.measures)
    const layers = options.styles ?? []
    this.looks = {
      tempo: paragraphLook('paragraph.tempo', layers),
      rehearsal: paragraphLook('paragraph.rehearsalmarks', layers),
      lyrics: paragraphLook('paragraph.lyrics', layers),
      chords: paragraphLook('paragraph.chordsymbols', layers),
    }
    this.spanned = ossia
      ? planSpans(score, score.ossiaSpans ?? [], staves, (measure, staff) => measure.ossia?.[staff])
      : planSpans(score, score.spans ?? [], staves, (measure, staff) => measure.staves[staff])
    this.sung = this.sungBars()
  }

  private sungBars(): ReadonlyMap<StaffId, ReadonlySet<number>> {
    if (this.options.style?.lyricsPlace === 'above') return new Map()
    const { measures } = this.score
    return new Map(
      this.staves.map((staff) => {
        const sung = measures.flatMap((measure, index) =>
          (measure.staves[staff] ?? []).some((voice) =>
            voice.events.some((event) => event.kind === 'notes' && event.lyrics?.length),
          )
            ? [index - 1, index, index + 1]
            : [],
        )
        return [staff, new Set(sung)]
      }),
    )
  }

  private overWords(staff: StaffId, first: number, last = first): boolean {
    const sung = this.sung.get(staff)
    if (!sung) return false
    for (let bar = first; bar <= last; bar += 1) if (sung.has(bar)) return true
    return false
  }

  private number(staff: StaffId) {
    return this.staves.indexOf(staff) + 1
  }

  measure(measure: Measure, index: number, resting = 0): () => string {
    this.index = index
    const next = index + Math.max(resting, 1)
    const after =
      next < (this.options.bars?.to ?? this.score.measures.length)
        ? this.score.measures[next]
        : undefined
    const last = (resting > 1 && this.score.measures[index + resting - 1]) || measure
    const sign: BarSign | null =
      resting > 1
        ? { kind: 'multiRest', element: `multiRest num="${resting}"` }
        : repeatSign(this.score.measures, index)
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
    const ossia = sign ? new Map<StaffId, string>() : this.ossia(measure, index, controls)
    const staves = this.staves.map((staff) => {
      const n = this.number(staff)
      const clef =
        after && clefIn(last, staff) !== clefIn(after, staff)
          ? `<clef xml:id="${clefId(next, n)}" ${clefAttrs(clefIn(after, staff), '')}/>`
          : ''
      if (sign) {
        const drawn = sign.element
          ? `<${sign.element} xml:id="${barMarkId(index, sign.kind)}-${n}"/>`
          : ''
        return `<staff n="${n}"><layer n="1">${drawn}${clef}</layer></staff>`
      }
      const layers = (measure.staves[staff] ?? []).map((voice, v) => {
        const stem = voice.stem === 'auto' ? '' : ` stem.dir="${voice.stem}"`
        const layer = layerOf(staff, voice, v)
        const events = isBarRest(voice.events, measure, this.score.meter)
          ? this.barRest(voice.events, layer, controls)
          : this.layer(voice.events, measure, layer, stem, controls)
        return `${layerOpen(layer.n)}${events}${v === 0 ? clef : ''}</layer>`
      })
      const [upper, lower, ...others] = layers
      if (
        upper !== undefined &&
        lower !== undefined &&
        measure.staves[staff]?.[1]?.lyrics === 'below'
      ) {
        const shared = sharedWordsAbove(upper, lower)
        layers.splice(0, layers.length, shared.upper, shared.lower, ...others)
      }
      const written = `<staff n="${n}">${layers.join('') || `<layer n="1">${clef}</layer>`}</staff>`
      const over = ossia.get(staff)
      return over ? `<ossia>${over}${written}</ossia>` : written
    })
    this.carryTies()
    const top = this.number(this.staves[0] ?? 'treble')
    const end = 1 + measure.ticks / unitTicks
    if (this.options.chordSymbols)
      for (const chord of measure.chords)
        if (chord.look !== 'hidden')
          controls.push(
            `<harm xml:id="${harmId(chord.tick)}" staff="${top}" tstamp="${at(chord.tick)}">${rendOf(harmText(chord, this.options.chordPrint), faceAttrs({ ...this.looks.chords, bold: true }))}</harm>`,
          )
    const lowest = this.number(this.staves.at(-1) ?? 'bass')
    for (const { tick, kind, offset, level } of measure.pedal ?? []) {
      controls.push(
        `<pedal xml:id="${pedalId(tick)}" staff="${lowest}" tstamp="${at(tick)}" dir="${kind === 'change' ? 'bounce' : kind}"${offset?.x ? ` ho="${offset.x}"` : ''}${offset?.y ? ` vo="${offset.y}"` : ''}/>`,
      )
      if (level !== undefined)
        controls.push(
          `<dir staff="${lowest}" tstamp="${at(tick)}" place="below" ho="${(offset?.x ?? 0) - 4}" vo="${(offset?.y ?? 0) - 4}"><rend fontsize="small">${PEDAL_LEVEL_SIGNS[level]}</rend></dir>`,
        )
    }
    const aboveChords = this.options.chordSymbols === true
    if (measure.tempo !== undefined && !aboveChords)
      controls.push(this.tempo(measure.tempo, `staff="${top}" tstamp="1"`, this.openingTempo))
    if (aboveChords && (measure.heading || measure.tempo !== undefined))
      controls.push(this.openingLine(measure, index, top))
    for (const [nth, change] of (measure.tempoChanges ?? []).entries())
      controls.push(
        this.tempoChange(
          change,
          measure.time,
          `xml:id="${barMarkId(index, 'tempo', nth)}" staff="${top}" tstamp="${at(measure.startTick + (change.at ?? 0))}"`,
        ),
      )
    const letter = this.rehearsals.get(index)
    if (letter)
      controls.push(
        `<reh xml:id="${barMarkId(index, 'rehearsal')}" staff="${top}" tstamp="${AFTER_BARLINE}" place="above">${rendOf(letter, `${this.looks.rehearsal.border ? ' rend="box"' : ''}${faceAttrs(this.looks.rehearsal)}`)}</reh>`,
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
    if (!sign) controls.push(...this.looseSpans(index))
    if (index + Math.max(resting, 1) - 1 === this.score.measures.length - 1)
      for (const open of this.open.values()) {
        if (open.octave) this.closeOctave(open)
        if (open.bracket) this.closeBracket(open)
      }
    return () =>
      `<measure ${attrs.join(' ')}>${staves.join('')}${joinArpeggios(controls).join('')}${(this.spans.get(index) ?? []).join('')}</measure>`
  }

  private ossia(measure: Measure, index: number, controls: string[]): Map<StaffId, string> {
    this.ossiaWriter ??= new Writer(this.score, this.staves, this.options, true)
    return this.ossiaWriter.ossiaStaves(measure, index, controls)
  }

  ossiaStaves(measure: Measure, index: number, controls: string[]): Map<StaffId, string> {
    this.ossiaOnly = true
    this.index = index
    const unitTicks = ticksOf({ value: measure.time.unit, dots: 0 }, this.score.meter)
    this.stamp = (tick: number) => 1 + (tick - measure.startTick) / unitTicks
    const own: string[] = []
    const prefixed = (xml: string) => xml.replace(/xml:id="/g, 'xml:id="o-').replace(/"#/g, '"#o-')
    const written = new Map<StaffId, string>()
    for (const staff of this.staves) {
      const voices = measure.ossia?.[staff]
      if (!voices || voices.length === 0) continue
      const layers = voices.map((voice, v) => {
        const stem = voice.stem === 'auto' ? '' : ` stem.dir="${voice.stem}"`
        const layer = layerOf(staff, voice, v)
        return `${layerOpen(layer.n)}${this.layer(voice.events, measure, layer, stem, own)}</layer>`
      })
      written.set(staff, `<oStaff n="${this.number(staff)}">${prefixed(layers.join(''))}</oStaff>`)
    }
    this.carryTies()
    controls.push(...own.filter((control) => OSSIA_CONTROLS.test(control)).map(prefixed))
    return written
  }

  private closeOctave(open: Open) {
    if (!open.octave) return
    const { staff, n } = open.layer
    const lines = this.spans.get(open.octave.measure) ?? []
    lines.push(
      octaveLine(this.number(staff), markId(staff, open.octave.tick, n, 'octave'), open.octave),
    )
    this.spans.set(open.octave.measure, lines)
    open.octave = undefined
  }

  private closeBracket(open: Open) {
    if (!open.bracket) return
    const { staff, n } = open.layer
    const lines = this.spans.get(open.bracket.measure) ?? []
    lines.push(
      bracketLine(this.number(staff), markId(staff, open.bracket.tick, n, 'bracket'), open.bracket),
    )
    this.spans.set(open.bracket.measure, lines)
    open.bracket = undefined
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
      this.score.meter,
      measure.time,
      barStartOf(measure, this.score.meter),
      this.options.style?.beams,
      this.options.style?.beamRests,
    )
    const opens = (groups: readonly (readonly number[])[], index: number) =>
      groups.some((group) => group[0] === index)
    const closes = (groups: readonly (readonly number[])[], index: number) =>
      groups.some((group) => group.at(-1) === index)
    const paired = tremoloPairs(events)
    return beamedStems(events, beams)
      .map((event, index) => {
        const pair = paired.get(index) ?? paired.get(index - 1)
        const as = pair ? { ...event, duration: pair.duration } : event
        const next = events[index + 1]
        const splits =
          next?.kind === 'notes' &&
          next.marks?.beam === 'secondary' &&
          beams.some((beam) => beam.includes(index) && beam.includes(index + 1))
        const own = this.event(as, layer, stem, controls)
        const written = splits
          ? own.replace(/<(chord|note)(?![^>]*grace=)\s/, '<$1 breaksec="1" ')
          : own
        const tuplet = event.duration.tuplet
        const tupletMarks = event.kind === 'notes' ? event.marks : undefined
        const side = tupletMarks?.tupletSide
        const placed = side ? ` bracket.place="${side}" num.place="${side}"` : ''
        return [
          opens(tuplets, index) && tuplet
            ? `<tuplet xml:id="${tupletId(layer.staff, event.tick, layer.n, tuplet.num)}" num="${tuplet.num}" numbase="${tuplet.numbase}"${tupletLook(this.options.style, tupletMarks, isUsualTuplet(tuplet, this.score.meter))}${placed}>`
            : '',
          opens(beams, index) ? beamOpen(events, beams, index, layer) : '',
          paired.has(index) ? `<fTrem unitdur="${paired.get(index)?.unit}">` : '',
          written,
          paired.has(index - 1) ? '</fTrem>' : '',
          closes(beams, index) ? '</beam>' : '',
          closes(tuplets, index) ? '</tuplet>' : '',
        ].join('')
      })
      .join('')
  }

  private barRest(events: readonly ScoreEvent[], layer: Layer, controls: string[]): string {
    const [first] = events
    return first
      ? this.event(first, layer, '', controls).replace(
          /<rest (xml:id="[^"]*")[^>]*>/,
          '<mRest $1/>',
        )
      : ''
  }

  private controlsOf(at: number | undefined, controls: string[]): string[] {
    if (this.ossiaOnly || at === undefined || at === this.index) return controls
    const spans = this.spans.get(at) ?? []
    this.spans.set(at, spans)
    return spans
  }

  private carryTies() {
    for (const staff of this.staves) {
      const open = new Map<number, string>()
      for (const [layer, tied] of this.tied) {
        if (!layer.startsWith(`${staff} `)) continue
        for (const [midi, id] of tied) open.set(midi, id)
        tied.clear()
      }
      this.carried.set(staff, open)
    }
  }

  private event(event: ScoreEvent, layer: Layer, stem: string, controls: string[]): string {
    const { staff, n: inLayer } = layer
    const tied = this.tied.get(layer.key) ?? new Map<number, string>()
    this.tied.set(layer.key, tied)
    const carried = this.carried.get(staff) ?? new Map<number, string>()
    const dots = event.duration.dots > 0 ? ` dots="${event.duration.dots}"` : ''
    const dur = `dur="${event.duration.value === 0.5 ? 'breve' : event.duration.value}"${dots}`
    if (event.kind === 'rest') {
      tied.clear()
      const id = restId(staff, event.tick, inLayer, event.hidden)
      const length = ticksOf(event.duration, this.score.meter)
      this.spanEnds(id, staff, controls)
      if (event.marks)
        this.drawn(
          event.marks,
          { id, tick: event.tick },
          layer,
          controls,
          this.stamp(event.tick + length),
        )
      if (event.consolidated) return `<space xml:id="${id}" ${dur}/>`
      return `<rest xml:id="${id}" ${dur}${event.hidden ? ' type="hidden"' : ''}/>`
    }
    const marks = event.marks
    const stemmed = `${marks?.stem ? ` stem.dir="${marks.stem}"` : stem}${marks?.offset?.stem?.y ? ` stem.len="${STEM_LENGTH + marks.offset.stem.y}"` : ''}${marks?.noStem && marks.slash !== 'beat' ? ' stem.visible="false"' : ''}`
    const artics = (marks?.articulations ?? [])
      .flatMap((artic) =>
        ARTIC[artic]
          ? [
              `<artic xml:id="${markId(staff, event.tick, inLayer, artic)}" artic="${ARTIC[artic]}"${marks?.articSide ? ` place="${marks.articSide}"` : ''}${marks?.offset?.[artic]?.y ? ` vo="${marks.offset[artic].y}"` : ''}${marks?.offset?.[artic]?.x ? ` ho="${marks.offset[artic].x}"` : ''}/>`,
            ]
          : [],
      )
      .join('')
    const single = event.notes.length === 1
    const id = single ? noteId(staff, event.tick, inLayer, 0) : chordId(staff, event.tick, inLayer)
    const below = staff === 'bass'
    const verses = event.lyrics
      ? this.verses(event.lyrics, layer, (verse) => verseId(staff, event.tick, inLayer, verse))
      : ''
    const inside = artics + verses
    const fingerings = event.notes.flatMap((written, i) =>
      (this.options.fingers || written.fingerMarked) && written.finger !== undefined
        ? [
            `<fing xml:id="${markId(staff, event.tick, inLayer, `finger${i}`)}" startid="#${id}" place="${below ? 'below' : 'above'}">${fingered(written.finger, written.fingerTo, marks?.fingerCautionary)}</fing>`,
          ]
        : [],
    )
    controls.push(...(below ? fingerings.toReversed() : fingerings))
    const notes = event.notes.map((written, i) => {
      const headId = noteId(staff, event.tick, inLayer, i)
      const from = tied.get(written.midi) ?? carried.get(written.midi)
      tied.delete(written.midi)
      carried.delete(written.midi)
      const side = marks?.tieSide ?? (from ? this.tieSides.get(from) : undefined)
      const lift = `tie${written.midi}-${written.into ?? 0}`
      const head = marks?.offset?.[`${lift}-h`]?.y ?? 0
      const tail = marks?.offset?.[`${lift}-t`]?.y ?? 0
      const raised = head || tail ? ` type="lift-${head}_${tail}"` : ''
      if (from)
        this.controlsOf(this.tieStarts.get(from), controls).push(
          `<tie xml:id="${markId(staff, event.tick, inLayer, `tie${written.midi}`)}" staff="${this.number(staff)}" startid="#${from}" endid="#${headId}"${this.tieSides.has(from) ? ` curvedir="${this.tieSides.get(from)}"` : ''}${this.tieDashes.has(from) ? ' lform="dashed"' : ''}${raised}/>`,
        )
      else if (marks?.tieIn)
        controls.push(
          `<tie xml:id="${markId(staff, event.tick, inLayer, `tie${written.midi}`)}" staff="${this.number(staff)}" tstamp="0" endid="#${headId}"${marks.tieSide ? ` curvedir="${marks.tieSide}"` : ''}/>`,
        )
      if (written.tie) {
        tied.set(written.midi, headId)
        this.tieStarts.set(headId, this.index)
        if (side) this.tieSides.set(headId, side)
        if (marks?.tieDashed) this.tieDashes.add(headId)
      }
      const bracketedAccid = written.courtesy && written.accidental !== null && !marks?.noAccid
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
              : written.accidental !== null && !written.courtesy && !marks?.noAccid
                ? `accid="${ACCID[written.accidental]}"`
                : written.spelled.accidental !== 0 && !bracketedAccid
                  ? `accid.ges="${ACCID[written.spelled.accidental]}"`
                  : '',
        single ? `${dur}${stemmed}${tremolo(marks?.ornament)}` : '',
        marks?.head ? ` ${HEAD_ATTRIBUTE[marks.head]}` : '',
        marks?.cue ? 'cue="true"' : '',
        marks?.noHead ? 'head.visible="false"' : '',
        marks?.slash
          ? `head.shape="slash" loc="4"${marks.slash === 'beat' ? ' stem.visible="false"' : ''}`
          : '',
        written.cross ? `staff="${this.number(crossedStaff(staff, written.cross))}"` : '',
        written.role || marks?.ink
          ? `type="${[written.role && `role-${written.role}`, marks?.ink && `ink-${marks.ink}`].filter(Boolean).join(' ')}"${written.role ? ' head.fill="solid"' : ''}`
          : '',
      ].filter(Boolean)
      const bracketed =
        bracketedAccid && written.accidental !== null
          ? `<accid accid="${ACCID[written.accidental]}"${written.spelled.accidental !== 0 ? ` accid.ges="${ACCID[written.spelled.accidental]}"` : ''} enclose="paren"/>`
          : ''
      const within = bracketed + (single ? inside : '')
      return `<note ${attrs.join(' ')}${within ? `>${within}</note>` : '/>'}`
    })
    const length = ticksOf(event.duration, this.score.meter)
    const after = this.stamp(event.tick + length)
    this.marks(marks, { id, tick: event.tick }, layer, controls, after)
    if (marks?.step)
      controls.push(
        `<dir staff="${this.number(staff)}" tstamp="${this.stamp(event.tick + length / 2)}" place="below"><rend fontsize="small">${escapeXml(marks.step)}</rend></dir>`,
      )
    const graces = (marks?.grace ?? [])
      .map(
        (grace, i) =>
          `<note xml:id="${graceId(staff, event.tick, inLayer, i)}" grace="${grace.appoggiatura ? 'acc' : 'unacc'}" dur="8"${grace.appoggiatura ? '' : ' stem.mod="1slash"'} pname="${grace.spelled.letter.toLowerCase()}" oct="${writtenOctave(grace.midi, grace.spelled) + writtenShift(marks) / 12}"${grace.spelled.accidental !== 0 ? ` accid="${ACCID[grace.spelled.accidental]}"` : ''}/>`,
      )
      .join('')
    return (
      graces +
      (single
        ? (notes[0] ?? '')
        : `<chord xml:id="${id}" ${dur}${stemmed}${tremolo(marks?.ornament)}>${notes.join('')}${inside}</chord>`)
    )
  }

  private verses(lyrics: NoteLyrics, layer: Layer, idOf: (verse: number) => string): string {
    const above = (layer.lyrics ?? this.options.style?.lyricsPlace) === 'above'
    const sung = layer.lyrics ? layer.key : layer.staff
    return lyrics
      .map((syllable, verse) => {
        if (!syllable) return ''
        const open = this.words.get(`${sung} ${verse}`) ?? false
        this.words.set(`${sung} ${verse}`, syllable.hyphen)
        const wordpos = open ? (syllable.hyphen ? 'm' : 't') : syllable.hyphen ? 'i' : null
        const con = syllable.hyphen ? 'd' : syllable.held > 0 ? 'u' : null
        const attrs = [wordpos ? ` wordpos="${wordpos}"` : '', con ? ` con="${con}"` : ''].join('')
        const first = !this.numbered.has(verse)
        this.numbered.add(verse)
        const typed = /^\s*\d+\s*\./.test(syllable.text)
        const label =
          first && !typed && (verse > 0 || lyrics.length > 1) ? `<label>${verse + 1}.</label>` : ''
        return `<verse xml:id="${idOf(verse)}" n="${verse + 1}" type="verse-${verse + 1}"${above ? ' place="above"' : ''}>${label}<syl${attrs}${faceAttrs(this.looks.lyrics)}>${escapeXml(syllable.text)}</syl></verse>`
      })
      .join('')
  }

  private get openingTempo() {
    return { words: this.score.tempoText, upTo: this.score.tempoTo }
  }

  private openingLine(measure: Measure, index: number, top: number): string {
    const scale = Math.round(textScale(pageTextOf(this.options.styles ?? []), 'tempo') * 100)
    const said = [
      measure.heading ? `<rend fontweight="bold">${escapeXml(measure.heading)}</rend>` : '',
      measure.tempo === undefined
        ? ''
        : `<rend fontweight="normal" fontsize="${scale}%">${this.tempoWords(measure.tempo, this.openingTempo)}</rend>`,
    ].filter(Boolean)
    return `<reh xml:id="${changeLabelId(index, 'heading', 0)}" staff="${top}" tstamp="${AFTER_BARLINE}" place="above"><rend halign="left">${said.join(NO_BREAK_SPACE)}</rend></reh>`
  }

  private tempoWords(tempo: number, said: TempoSaid): string {
    const unit = this.score.tempoUnit ?? beatUnit(this.score.meter)
    const metronome = regular(
      `${said.approx ? 'c. ' : ''}${unitNote(unit)} = ${tempoRange(tempo, said.upTo, unit, this.score.meter)}`,
    )
    return said.words && said.textOnly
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
    const meter =
      (time.parts && additiveMeter(time.parts, time.unit)) ??
      meterOf(time.count, time.unit) ??
      this.score.meter
    const unit = change.unit ?? beatUnit(meter)
    const dots = unit.endsWith('.') ? ' mm.dots="1"' : ''
    const said = change.text ?? (change.word && (tempoTermOf(change.word)?.text ?? change.word))
    const metronome = regular(`${change.approx ? 'c. ' : ''}${unitNote(unit)} = ${change.tempo}`)
    const inside =
      said && change.wordOnly
        ? facedText(said, this.looks.tempo)
        : `${words(said, this.looks.tempo)}${metronome}`
    return `<tempo ${placed} mm="${change.tempo}" mm.unit="${unit.replace('.', '')}"${dots} place="above" vo="${TEMPO_LIFT}vu">${inside}</tempo>`
  }

  private marks(
    marks: NoteMarks | undefined,
    at: Opened,
    layer: Layer,
    controls: string[],
    after: number,
  ) {
    const open = this.open.get(layer.key) ?? { layer }
    this.open.set(layer.key, open)
    const { staff } = layer
    const { id } = at
    const n = this.number(staff)
    const markOf = (from: Opened, kind: string) => markId(staff, from.tick, layer.n, kind)
    if (open.octave && marks?.octave !== open.octave.line) this.closeOctave(open)
    if (open.bracket && marks?.bracket !== open.bracket.line) this.closeBracket(open)
    if (open.gliss) {
      this.controlsOf(open.gliss.measure, controls).push(
        `<gliss xml:id="${markOf(open.gliss, 'glissando')}"${open.gliss.vo ? ` vo="${open.gliss.vo}"` : ''}${open.gliss.ho ? ` ho="${open.gliss.ho}"` : ''} staff="${n}" startid="#${open.gliss.id}" endid="#${id}"/>`,
      )
      open.gliss = undefined
    }
    if (marks?.glissando) {
      const { x: ho, y: vo } = offsetOfPart(marks.offset, 'glissando')
      open.gliss = { ...at, measure: this.index, ho, vo }
    }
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
          measure: this.index,
          last: id,
          ...(marks.offset?.bracket?.y ? { vo: marks.offset.bracket.y } : {}),
          ...(marks.offset?.bracket?.x ? { ho: marks.offset.bracket.x } : {}),
        }
    }
    this.spanEnds(id, staff, controls)
    if (marks) this.drawn(marks, at, layer, controls, after)
  }

  private spanEnds(id: string, staff: StaffId, controls: string[]) {
    const n = this.number(staff)
    const ending = this.spanned.byEnd.get(id) ?? []
    const at = (planned: PlannedSpan) =>
      spanElement(
        planned,
        n,
        `startid="#${planned.start?.id}" endid="#${id}"`,
        this.overWords(planned.span.staff, planned.first, planned.last),
      )
    for (const planned of ending)
      if (planned.span.kind === 'slur') this.controlsOf(planned.first, controls).push(at(planned))
    for (const planned of ending)
      if (planned.span.kind === 'hairpin')
        this.controlsOf(planned.first, controls).push(at(planned))
    for (const planned of this.spanned.byStart.get(id) ?? []) {
      const qualifier = qualifierElement(
        planned,
        n,
        `startid="#${id}"`,
        this.overWords(planned.span.staff, planned.first, planned.last),
      )
      if (qualifier) controls.push(qualifier)
    }
  }

  private looseSpans(index: number): string[] {
    return (this.spanned.loose.get(index) ?? []).flatMap((planned) => {
      const n = this.number(planned.span.staff)
      const ends = looseEnds(this.score, planned)
      const qualifier = planned.start
        ? null
        : qualifierElement(
            planned,
            n,
            `tstamp="${stampIn(this.score, index, planned.span.from)}"`,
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
    const key = `${staff} ${tick} ${marks.dynamic} ${marks.dynamicQualifier ?? ''} ${marks.dynamicWords ?? ''}`
    if (this.dynamics.has(key)) return false
    this.dynamics.add(key)
    return true
  }

  private drawn(marks: NoteMarks, at: Opened, layer: Layer, controls: string[], after: number) {
    const { staff } = layer
    const { id, tick } = at
    const n = this.number(staff)
    const ref = `startid="#${id}"`
    const own = (kind: string) => {
      const { x: along, y: by } = offsetOfPart(marks.offset, kind)
      return `xml:id="${markId(staff, at.tick, layer.n, kind)}"${by ? ` vo="${by}"` : ''}${along ? ` ho="${along}"` : ''}`
    }
    const above = staff !== 'bass'
    if (marks.dynamic && this.dynamicIsNew(marks, staff, tick))
      controls.push(
        `<dynam ${own('dynamic')}${marks.markSize ? ` type="size-${marks.markSize}"` : ''} staff="${n}" ${ref} place="${(layer.up && marks.dynamicVoice) || this.overWords(staff, this.index) ? 'above' : 'below'}">${marks.dynamicEditorial ? '(' : ''}${qualifiedDynamic(marks.dynamic, marks.dynamicQualifier)}${marks.dynamicEditorial ? ')' : ''}${marks.dynamicWords ? ` ${escapeXml(marks.dynamicWords)}` : ''}</dynam>`,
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
    const fermata = fermataOf(marks.articulations)
    if (fermata)
      controls.push(
        `<fermata ${own(fermata)} staff="${n}" ${ref} place="${above ? 'above' : 'below'}"${fermataLook(fermata, above)}/>`,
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
    if (marks.laissezVibrer)
      controls.push(
        `<lv ${own('lv')} staff="${n}" ${ref} tstamp2="0m+${Math.min(after, this.stamp(tick) + 0.5)}"/>`,
      )
    if (marks.arpeggio)
      controls.push(
        `<arpeg ${own('arpeggio')} staff="${n}" plist="#${id}"${marks.arpeggio === true ? '' : ` order="${marks.arpeggio}"`}/>`,
      )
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
      controls.push(
        `<harm ${own('figures')} staff="${this.staves.length}" ${ref} place="below"><fb>${figuresOf(
          marks.figures,
        )
          .map((figure) => `<f>${escapeXml(figure)}</f>`)
          .join('')}</fb></harm>`,
      )
    if (marks.text) {
      const styled = styledStaffText(
        { text: marks.text, textStyle: marks.textStyle, textRuns: marks.textRuns },
        this.options.styles ?? [],
        markId(staff, at.tick, layer.n, 'text'),
      )
      controls.push(
        `<dir ${own('text')}${typed(
          marks.textErase && 'erase',
          ...styled.kinds,
          marks.markSize && `size-${marks.markSize}`,
        )} staff="${marks.textSystem ? 1 : n}" ${ref} place="${marks.textBelow ? 'below' : 'above'}">${boxed(styled.xml, marks.textBox ?? (styled.border || undefined))}</dir>`,
      )
    }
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
