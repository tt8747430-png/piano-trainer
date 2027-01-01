import type { InBothLanguages, Language } from './language'
import expressionRows from './data/expressions.json'
import baroqueRows from './data/baroque-ornaments.json'
import type { SpelledNote } from './note'
import type { Midi } from './pitch'
import type { FingerMarks } from './finger-marks'
import type { TempoEquation } from './time'
import type { PartOffsets } from './offset'

export const ARTICULATIONS = [
  'staccato',
  'staccatissimo',
  'accent',
  'tenuto',
  'portato',
  'marcato',
  'stress',
  'unstress',
  'fermata',
  'fermata-very-short',
  'fermata-short',
  'fermata-long',
  'fermata-very-long',
  'fermata-short-henze',
  'fermata-long-henze',
  'curlew',
  'upbow',
  'downbow',
  'stopped',
  'open',
  'scoop',
  'plop',
  'doit-short',
  'doit',
  'doit-long',
  'fall-short',
  'fall',
  'fall-long',
  'scoop-wavy',
  'scoop-straight',
  'plop-wavy',
  'plop-straight',
  'doit-wavy',
  'doit-straight',
  'fall-wavy',
  'fall-straight',
  'breath',
  'breath-tick',
  'breath-upbow',
  'breath-salzedo',
  'caesura',
  'caesura-thick',
  'caesura-short',
  'caesura-curved',
  'caesura-stroke',
] as const
export type Articulation = (typeof ARTICULATIONS)[number]
export const ON_THE_NOTE: readonly Articulation[] = [
  'staccato',
  'staccatissimo',
  'accent',
  'tenuto',
  'portato',
  'marcato',
  'stress',
  'unstress',
  'upbow',
  'downbow',
  'stopped',
  'open',
]
export const JAZZ_MARKS = [
  'scoop',
  'plop',
  'doit-short',
  'doit',
  'doit-long',
  'fall-short',
  'fall',
  'fall-long',
  'scoop-wavy',
  'scoop-straight',
  'plop-wavy',
  'plop-straight',
  'doit-wavy',
  'doit-straight',
  'fall-wavy',
  'fall-straight',
] as const
export type JazzMark = (typeof JAZZ_MARKS)[number]
type JazzMove = 'scoop' | 'plop' | 'doit' | 'fall'
export interface JazzLook {
  readonly move: JazzMove
  readonly line: 'curved' | 'straight' | 'wavy'
  readonly length: 'short' | 'medium' | 'long'
}
export const JAZZ_LOOKS: Readonly<Record<JazzMark, JazzLook>> = {
  scoop: { move: 'scoop', line: 'curved', length: 'medium' },
  plop: { move: 'plop', line: 'curved', length: 'medium' },
  'doit-short': { move: 'doit', line: 'curved', length: 'short' },
  doit: { move: 'doit', line: 'curved', length: 'medium' },
  'doit-long': { move: 'doit', line: 'curved', length: 'long' },
  'fall-short': { move: 'fall', line: 'curved', length: 'short' },
  fall: { move: 'fall', line: 'curved', length: 'medium' },
  'fall-long': { move: 'fall', line: 'curved', length: 'long' },
  'scoop-wavy': { move: 'scoop', line: 'wavy', length: 'medium' },
  'scoop-straight': { move: 'scoop', line: 'straight', length: 'medium' },
  'plop-wavy': { move: 'plop', line: 'wavy', length: 'medium' },
  'plop-straight': { move: 'plop', line: 'straight', length: 'medium' },
  'doit-wavy': { move: 'doit', line: 'wavy', length: 'medium' },
  'doit-straight': { move: 'doit', line: 'straight', length: 'medium' },
  'fall-wavy': { move: 'fall', line: 'wavy', length: 'medium' },
  'fall-straight': { move: 'fall', line: 'straight', length: 'medium' },
}
const jazzOf = (...moves: readonly JazzMove[]): readonly JazzMark[] =>
  JAZZ_MARKS.filter((mark) => moves.includes(JAZZ_LOOKS[mark].move))
export const FERMATAS = [
  'fermata',
  'fermata-very-short',
  'fermata-short',
  'fermata-long',
  'fermata-very-long',
  'curlew',
  'fermata-long-henze',
  'fermata-short-henze',
] as const
export type Fermata = (typeof FERMATAS)[number]
const BREATHS = ['breath', 'breath-tick', 'breath-upbow', 'breath-salzedo'] as const
export type Breath = (typeof BREATHS)[number]
export const CAESURAS = [
  'caesura',
  'caesura-thick',
  'caesura-short',
  'caesura-curved',
  'caesura-stroke',
] as const
export type Caesura = (typeof CAESURAS)[number]
const AT_THE_END: ReadonlySet<Articulation> = new Set<Articulation>([
  'staccato',
  'staccatissimo',
  'tenuto',
  'portato',
  ...FERMATAS,
  ...BREATHS,
  ...CAESURAS,
])
export const isAtTheEnd = (articulation: Articulation): boolean => AT_THE_END.has(articulation)
const RIVALS: readonly (readonly Articulation[])[] = [
  FERMATAS,
  BREATHS,
  CAESURAS,
  ['upbow', 'downbow'],
  ['stopped', 'open'],
  jazzOf('scoop', 'plop'),
  jazzOf('doit', 'fall'),
]
export const rivalsOf = (articulation: Articulation): readonly Articulation[] =>
  RIVALS.find((group) => group.includes(articulation)) ?? [articulation]
export const fermataOf = (articulations: readonly Articulation[] | undefined): Fermata | null =>
  FERMATAS.find((each) => articulations?.includes(each)) ?? null
export const breathOf = (articulations: readonly Articulation[] | undefined): Breath | null =>
  BREATHS.find((each) => articulations?.includes(each)) ?? null
export const caesuraOf = (articulations: readonly Articulation[] | undefined): Caesura | null =>
  CAESURAS.find((each) => articulations?.includes(each)) ?? null

const PLAIN_ORNAMENTS = [
  'trill',
  'mordent',
  'long-mordent',
  'lower-mordent',
  'turn',
  'inverted-turn',
  'delayed-turn',
  'delayed-inverted-turn',
  'slashed-turn',
  'haydn',
  'schleifer',
  'tremolo-1',
  'tremolo-2',
  'tremolo-3',
  'tremolo-4',
  'tremolo-5',
  'buzz-roll',
] as const
export type PlainOrnament = (typeof PLAIN_ORNAMENTS)[number]
export type BaroqueOrnament = `baroque-${string}`
export type Ornament = PlainOrnament | BaroqueOrnament

interface BaroqueEntry {
  readonly glyph: string
  readonly code: string
  readonly name: InBothLanguages
  readonly steps: readonly number[]
}

const isBaroqueId = (id: string): id is BaroqueOrnament => id.startsWith('baroque-')

const BAROQUE_ENTRIES: ReadonlyMap<string, BaroqueEntry> = new Map(
  baroqueRows.map(({ id, ...entry }) => [id, entry]),
)

export const BAROQUE_ORNAMENTS: readonly BaroqueOrnament[] = [...BAROQUE_ENTRIES.keys()].filter(
  isBaroqueId,
)

export const isBaroque = (ornament: Ornament): ornament is BaroqueOrnament =>
  BAROQUE_ENTRIES.has(ornament)

export function baroqueOrnament(ornament: BaroqueOrnament): BaroqueEntry {
  const entry = BAROQUE_ENTRIES.get(ornament)
  if (!entry) throw new Error(`No ornament "${ornament}"`)
  return entry
}

export const ORNAMENTS: readonly Ornament[] = [...PLAIN_ORNAMENTS, ...BAROQUE_ORNAMENTS]
export const TREMOLO_STROKES = [1, 2, 3, 4, 5] as const
export type TremoloStrokes = (typeof TREMOLO_STROKES)[number]

export const tremoloStrokes = (ornament: Ornament | undefined): TremoloStrokes | null =>
  TREMOLO_STROKES.find((strokes) => ornament === `tremolo-${strokes}`) ?? null

export const rollStrokes = (ornament: Ornament | undefined): TremoloStrokes | null =>
  ornament === 'buzz-roll' ? 4 : tremoloStrokes(ornament)

export const LEVELS = ['pppp', 'ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff', 'ffff'] as const
export const FORCES = ['fz', 'ffz', 'rfz', 'rffz', 'sfz', 'sffz', 'mfz', 'sf', 'rf'] as const
export type Level = (typeof LEVELS)[number]
export const FORTE_SIDE = ['mf', 'f', 'ff', 'fff', 'ffff'] as const satisfies readonly Level[]
export const PIANO_SIDE = ['mp', 'p', 'pp', 'ppp', 'pppp'] as const satisfies readonly Level[]
type ForteSide = (typeof FORTE_SIDE)[number]
type PianoSide = (typeof PIANO_SIDE)[number]
type Paired = `${ForteSide}${PianoSide}` | `${PianoSide}${ForteSide}`
const paired = <A extends Level, B extends Level>(first: A, second: B): `${A}${B}` =>
  `${first}${second}`
const PAIRED: readonly Paired[] = [
  ...FORTE_SIDE.flatMap((first) => PIANO_SIDE.map((second) => paired(first, second))),
  ...PIANO_SIDE.flatMap((first) => FORTE_SIDE.map((second) => paired(first, second))),
]
export const COMBINED = ['sfp', 'sfpp'] as const
type Combined = (typeof COMBINED)[number]
type Force = (typeof FORCES)[number]
export type Dynamic = Level | Force | Combined | Paired
export const DYNAMICS: readonly Dynamic[] = [...LEVELS, ...FORCES, ...COMBINED, ...PAIRED]

const isLevel = (text: string): text is Level => LEVELS.some((level) => level === text)

export function pairedLevels(dynamic: Dynamic): readonly [Level, Level] | null {
  for (let at = 1; at < dynamic.length; at += 1) {
    const first = dynamic.slice(0, at)
    const second = dynamic.slice(at)
    if (isLevel(first) && isLevel(second) && first.endsWith('f') !== second.endsWith('f'))
      return [first, second]
  }
  return null
}

export const isPaired = (dynamic: Dynamic): dynamic is Paired =>
  PAIRED.some((each) => each === dynamic)

export const pairOf = (first: Level, second: Level): Dynamic | null =>
  PAIRED.find((each) => each === `${first}${second}`) ?? null

export const DYNAMIC_QUALIFIERS = ['subito', 'poco', 'molto', 'piu', 'meno', 'possibile'] as const
export type DynamicQualifier = (typeof DYNAMIC_QUALIFIERS)[number]

export const QUALIFIER_TEXT: Readonly<Record<DynamicQualifier, string>> = {
  subito: 'sub.',
  poco: 'poco',
  molto: 'molto',
  piu: 'più',
  meno: 'meno',
  possibile: 'possibile',
}

export const qualifiesAfter = (qualifier: DynamicQualifier): boolean => qualifier === 'possibile'

const qualifiedDynamic = (dynamic: Dynamic, qualifier?: DynamicQualifier): string =>
  !qualifier
    ? dynamic
    : qualifiesAfter(qualifier)
      ? `${dynamic} ${QUALIFIER_TEXT[qualifier]}`
      : `${QUALIFIER_TEXT[qualifier]} ${dynamic}`

export function dynamicText(
  marks: Pick<NoteMarks, (typeof DYNAMIC_MARKS)[number]>,
  [open, close]: readonly [string, string] = ['(', ')'],
): string {
  if (!marks.dynamic) return ''
  const said = qualifiedDynamic(marks.dynamic, marks.dynamicQualifier)
  const printed = marks.dynamicEditorial ? `${open}${said}${close}` : said
  if (!marks.dynamicWords) return printed
  return marks.dynamicWordsFirst
    ? `${marks.dynamicWords} ${printed}`
    : `${printed} ${marks.dynamicWords}`
}

export const TEMPO_QUALIFIERS = [
  'piu',
  'molto',
  'poco',
  'meno',
  'appena',
  'doppio',
  'non-troppo',
  'non-tanto',
] as const
export type TempoQualifier = (typeof TEMPO_QUALIFIERS)[number]

export const TEMPO_QUALIFIER_TEXT: Readonly<Record<TempoQualifier, string>> = {
  piu: 'più',
  molto: 'molto',
  poco: 'poco',
  meno: 'meno',
  appena: 'appena',
  doppio: 'doppio',
  'non-troppo': 'non troppo',
  'non-tanto': 'non tanto',
}

export const tempoQualifiesAfter = (qualifier: TempoQualifier): boolean =>
  qualifier.startsWith('non-')

export function expressionText(marks: {
  readonly expression?: Expression
  readonly tempoQualifier?: TempoQualifier
}): string {
  if (!marks.expression) return ''
  const words = expressionWords(marks.expression)
  const qualifier = isRelativeTempo(marks.expression) ? marks.tempoQualifier : undefined
  if (!qualifier) return words
  const said = TEMPO_QUALIFIER_TEXT[qualifier]
  return tempoQualifiesAfter(qualifier)
    ? `${words} ${said}`
    : `${said} ${words.charAt(0).toLowerCase()}${words.slice(1)}`
}

export const OCTAVE_LINES = ['8va', '8vb', '15ma', '15mb', '22ma', '22mb'] as const
export type OctaveLine = (typeof OCTAVE_LINES)[number]
export const BRACKET_LINES = [
  'bracket',
  'bracket-dashed',
  'bracket-dotted',
  'bracket-start',
  'bracket-end',
  'line',
  'line-dashed',
  'line-arrow',
  'line-dashed-arrow',
  'line-wavy',
  'line-thick',
  'line-widening',
  'line-narrowing',
  'trill-line',
] as const
export type BracketLine = (typeof BRACKET_LINES)[number]
export const LINE_WORDS_PLACES = ['middle', 'end'] as const
export type LineWordsPlace = (typeof LINE_WORDS_PLACES)[number]

export const UPRIGHT_LINES = [
  'brace-left',
  'brace-right',
  'upright-bracket-left',
  'upright-bracket-right',
  'upright-bracket-left-top',
  'upright-bracket-right-top',
  'upright-dashed-bracket-left',
  'upright-dashed-bracket-right',
  'upright-dashed-bracket-left-top',
  'upright-dashed-bracket-right-top',
  'upright-line',
  'upright-dashed-line',
  'upright-arrow',
  'upright-dashed-arrow',
] as const
export type UprightLine = (typeof UPRIGHT_LINES)[number]
export interface UprightLook {
  readonly side: 'left' | 'right'
  readonly stroke: 'solid' | 'dashed' | 'brace'
  readonly ends: 'none' | 'top' | 'both' | 'arrow'
}
export const UPRIGHT_LOOKS: Readonly<Record<UprightLine, UprightLook>> = {
  'brace-left': { side: 'left', stroke: 'brace', ends: 'none' },
  'brace-right': { side: 'right', stroke: 'brace', ends: 'none' },
  'upright-bracket-left': { side: 'left', stroke: 'solid', ends: 'both' },
  'upright-bracket-right': { side: 'right', stroke: 'solid', ends: 'both' },
  'upright-bracket-left-top': { side: 'left', stroke: 'solid', ends: 'top' },
  'upright-bracket-right-top': { side: 'right', stroke: 'solid', ends: 'top' },
  'upright-dashed-bracket-left': { side: 'left', stroke: 'dashed', ends: 'both' },
  'upright-dashed-bracket-right': { side: 'right', stroke: 'dashed', ends: 'both' },
  'upright-dashed-bracket-left-top': { side: 'left', stroke: 'dashed', ends: 'top' },
  'upright-dashed-bracket-right-top': { side: 'right', stroke: 'dashed', ends: 'top' },
  'upright-line': { side: 'left', stroke: 'solid', ends: 'none' },
  'upright-dashed-line': { side: 'left', stroke: 'dashed', ends: 'none' },
  'upright-arrow': { side: 'left', stroke: 'solid', ends: 'arrow' },
  'upright-dashed-arrow': { side: 'left', stroke: 'dashed', ends: 'arrow' },
}

export const EXPRESSION_GROUP_IDS = [
  'character',
  'tempo',
  'keyboard',
  'common',
  'choral',
  'strings',
  'conductor',
  'function',
] as const
type ExpressionGroup = (typeof EXPRESSION_GROUP_IDS)[number]
export type Expression = string

interface ExpressionEntry {
  readonly group: ExpressionGroup
  readonly words: string
  readonly glyph?: string
  readonly code: string
  readonly upright: boolean
  readonly relative: boolean
  readonly tempoTo?: number
  readonly tempoHeld?: number
  readonly name: InBothLanguages
  readonly meaning: InBothLanguages
}

const isExpressionGroup = (value: string): value is ExpressionGroup =>
  EXPRESSION_GROUP_IDS.some((group) => group === value)

const EXPRESSION_ENTRIES: ReadonlyMap<Expression, ExpressionEntry> = new Map(
  expressionRows.map((row) => {
    if (!isExpressionGroup(row.group))
      throw new Error(`Expression "${row.id}": no group "${row.group}"`)
    const glyph = 'glyph' in row ? row.glyph : undefined
    const words = 'text' in row ? row.text : glyph
    if (words === undefined) throw new Error(`Expression "${row.id}" has no text and no glyph`)
    return [
      row.id,
      {
        group: row.group,
        words,
        ...(glyph === undefined ? {} : { glyph }),
        code: row.code,
        upright: 'upright' in row && row.upright === true,
        relative: 'relative' in row && row.relative === true,
        ...('tempoTo' in row ? { tempoTo: row.tempoTo } : {}),
        ...('tempoHeld' in row ? { tempoHeld: row.tempoHeld } : {}),
        name: row.name,
        meaning: row.meaning,
      },
    ]
  }),
)

export const EXPRESSIONS: readonly Expression[] = [...EXPRESSION_ENTRIES.keys()]

const BY_GROUP = new Map(
  EXPRESSION_GROUP_IDS.map((group) => [
    group,
    EXPRESSIONS.filter((each) => EXPRESSION_ENTRIES.get(each)?.group === group),
  ]),
)

export const expressionsIn = (group: ExpressionGroup): readonly Expression[] =>
  BY_GROUP.get(group) ?? []

function expressionOf(expression: Expression): ExpressionEntry {
  const entry = EXPRESSION_ENTRIES.get(expression)
  if (!entry) throw new Error(`No expression "${expression}"`)
  return entry
}

export const expressionWords = (expression: Expression): string => expressionOf(expression).words

export const expressionName = (expression: Expression, locale: Language): string =>
  expressionOf(expression).name[locale]

export const expressionMeaning = (expression: Expression, locale: Language): string =>
  EXPRESSION_ENTRIES.get(expression)?.meaning[locale] ?? ''

export const expressionCode = (expression: Expression): string => expressionOf(expression).code

export const isUprightExpression = (expression: Expression): boolean =>
  EXPRESSION_ENTRIES.get(expression)?.upright === true

export const expressionGlyph = (expression: Expression): string | null =>
  EXPRESSION_ENTRIES.get(expression)?.glyph ?? null

export const isRelativeTempo = (expression: Expression | undefined): boolean =>
  expression !== undefined && EXPRESSION_ENTRIES.get(expression)?.relative === true

export const tempoMovedTo = (expression: Expression | undefined): number | undefined =>
  expression === undefined ? undefined : EXPRESSION_ENTRIES.get(expression)?.tempoTo

export const tempoHeldAt = (expression: Expression | undefined): number | undefined =>
  expression === undefined ? undefined : EXPRESSION_ENTRIES.get(expression)?.tempoHeld

export const SWING_STRENGTHS = ['light', 'medium', 'heavy', 'twoToOne', 'threeToOne'] as const
export type SwingStrength = (typeof SWING_STRENGTHS)[number]
export const SWING_UNITS = ['eighths', 'sixteenths'] as const
export type SwingUnit = (typeof SWING_UNITS)[number]

export const SWING_MARKS = [
  'eighths',
  'eighthsLight',
  'eighthsHeavy',
  'eighthsTwoToOne',
  'eighthsThreeToOne',
  'sixteenths',
  'sixteenthsLight',
  'sixteenthsHeavy',
  'sixteenthsTwoToOne',
  'sixteenthsThreeToOne',
  'straight',
] as const
export type SwingMark = (typeof SWING_MARKS)[number]

const SWING_OF: Readonly<Record<SwingMark, { unit: SwingUnit; strength: SwingStrength } | null>> = {
  eighths: { unit: 'eighths', strength: 'medium' },
  eighthsLight: { unit: 'eighths', strength: 'light' },
  eighthsHeavy: { unit: 'eighths', strength: 'heavy' },
  eighthsTwoToOne: { unit: 'eighths', strength: 'twoToOne' },
  eighthsThreeToOne: { unit: 'eighths', strength: 'threeToOne' },
  sixteenths: { unit: 'sixteenths', strength: 'medium' },
  sixteenthsLight: { unit: 'sixteenths', strength: 'light' },
  sixteenthsHeavy: { unit: 'sixteenths', strength: 'heavy' },
  sixteenthsTwoToOne: { unit: 'sixteenths', strength: 'twoToOne' },
  sixteenthsThreeToOne: { unit: 'sixteenths', strength: 'threeToOne' },
  straight: null,
}

export const swingOf = (mark: SwingMark) => SWING_OF[mark]

const SWING_MARK_OF: Readonly<Record<SwingUnit, Readonly<Record<SwingStrength, SwingMark>>>> = {
  eighths: {
    light: 'eighthsLight',
    medium: 'eighths',
    heavy: 'eighthsHeavy',
    twoToOne: 'eighthsTwoToOne',
    threeToOne: 'eighthsThreeToOne',
  },
  sixteenths: {
    light: 'sixteenthsLight',
    medium: 'sixteenths',
    heavy: 'sixteenthsHeavy',
    twoToOne: 'sixteenthsTwoToOne',
    threeToOne: 'sixteenthsThreeToOne',
  },
}

export const swingMark = (unit: SwingUnit, strength: SwingStrength): SwingMark =>
  SWING_MARK_OF[unit][strength]

const EIGHTHS = '\u{1D160}\u{1D160}'
const SIXTEENTHS = '\u{1D161}\u{1D161}'

export const SWING_TEXT: Readonly<Record<SwingMark, string>> = {
  eighths: `Swing ${EIGHTHS}`,
  eighthsLight: `Light swing ${EIGHTHS}`,
  eighthsHeavy: `Heavy swing ${EIGHTHS}`,
  eighthsTwoToOne: `Swing ${EIGHTHS} 2:1`,
  eighthsThreeToOne: `Swing ${EIGHTHS} 3:1`,
  sixteenths: `Swing ${SIXTEENTHS}`,
  sixteenthsLight: `Light swing ${SIXTEENTHS}`,
  sixteenthsHeavy: `Heavy swing ${SIXTEENTHS}`,
  sixteenthsTwoToOne: `Swing ${SIXTEENTHS} 2:1`,
  sixteenthsThreeToOne: `Swing ${SIXTEENTHS} 3:1`,
  straight: 'Straight',
}
export type QuarterTone = 1 | -1
export const QUARTER_TONE_CENTS = 50

export const QUARTER_ACCIDENTALS = [
  'quarter-sharp',
  'three-quarter-sharp',
  'quarter-flat',
  'three-quarter-flat',
] as const
export type QuarterAccidental = (typeof QUARTER_ACCIDENTALS)[number]
export const QUARTER_SPELLING: Readonly<
  Record<QuarterAccidental, { readonly accidental: -1 | 0 | 1; readonly quarter: QuarterTone }>
> = {
  'quarter-sharp': { accidental: 0, quarter: 1 },
  'three-quarter-sharp': { accidental: 1, quarter: 1 },
  'quarter-flat': { accidental: 0, quarter: -1 },
  'three-quarter-flat': { accidental: -1, quarter: -1 },
}

const TURKISH_ACCIDENTALS = [
  'koma-sharp',
  'bakiye-sharp',
  'kucuk-mucenneb-sharp',
  'buyuk-mucenneb-sharp',
  'koma-flat',
  'bakiye-flat',
  'kucuk-mucenneb-flat',
  'buyuk-mucenneb-flat',
] as const
const PERSIAN_ACCIDENTALS = ['sori', 'koron'] as const
export const MICROTONES = [...TURKISH_ACCIDENTALS, ...PERSIAN_ACCIDENTALS] as const
export type Microtone = (typeof MICROTONES)[number]
export const isMicrotone = (value: unknown): value is Microtone =>
  MICROTONES.some((each) => each === value)

const TURKISH_COMMA = 1200 / 53
const PERSIAN_STEP = 1200 / 17

export const MICROTONE_CENTS: Readonly<Record<Microtone, number>> = {
  'koma-sharp': TURKISH_COMMA,
  'bakiye-sharp': 4 * TURKISH_COMMA,
  'kucuk-mucenneb-sharp': 5 * TURKISH_COMMA,
  'buyuk-mucenneb-sharp': 8 * TURKISH_COMMA,
  'koma-flat': -TURKISH_COMMA,
  'bakiye-flat': -4 * TURKISH_COMMA,
  'kucuk-mucenneb-flat': -5 * TURKISH_COMMA,
  'buyuk-mucenneb-flat': -8 * TURKISH_COMMA,
  sori: PERSIAN_STEP,
  koron: -PERSIAN_STEP,
}

export const MICROTONE_SMUFL = {
  'koma-sharp': 'accidentalKomaSharp',
  'bakiye-sharp': 'accidentalBakiyeSharp',
  'kucuk-mucenneb-sharp': 'accidentalKucukMucennebSharp',
  'buyuk-mucenneb-sharp': 'accidentalBuyukMucennebSharp',
  'koma-flat': 'accidentalKomaFlat',
  'bakiye-flat': 'accidentalBakiyeFlat',
  'kucuk-mucenneb-flat': 'accidentalKucukMucennebFlat',
  'buyuk-mucenneb-flat': 'accidentalBuyukMucennebFlat',
  sori: 'accidentalSori',
  koron: 'accidentalKoron',
} as const satisfies Readonly<Record<Microtone, string>>

type SlashKind = 'beat' | 'rhythm'

export const NOTEHEADS = [
  'cross',
  'diamond',
  'slash',
  'triangle',
  'square',
  'bracketed',
  'square-bracketed',
] as const
export type Notehead = (typeof NOTEHEADS)[number]
export type Courtesy = true | 'square'
export const TRILL_ACCIDENTALS = ['sharp', 'flat', 'natural'] as const
export type TrillAccidental = (typeof TRILL_ACCIDENTALS)[number]

export const FINAL_SPEEDS = [50, 60, 75, 90, 110, 125, 150] as const
export const NOTE_LEVELS = [50, 75, 125, 150] as const
export const MARK_SIZES = [75, 125, 150, 200] as const
export type MarkSize = (typeof MARK_SIZES)[number]
export type NoteLevel = (typeof NOTE_LEVELS)[number]
export type FinalSpeed = (typeof FINAL_SPEEDS)[number]

export const FERMATA_HOLDS = [1.25, 1.5, 2, 3] as const
export type FermataHold = (typeof FERMATA_HOLDS)[number]

export const INKS = ['red', 'blue', 'green', 'orange'] as const
export type Ink = (typeof INKS)[number]
export const INK_HEX: Readonly<Record<Ink, string>> = {
  red: '#D92B2B',
  blue: '#2563C9',
  green: '#2F8A3E',
  orange: '#D9731A',
}

export const PEDALS = ['down', 'up', 'change'] as const
export type Pedal = (typeof PEDALS)[number]
export const PEDAL_CODES: Readonly<Record<Pedal, string>> = { down: 'ped', up: '*', change: '^' }

export const TECHNIQUE_ARTICULATIONS = ['upbow', 'downbow', 'stopped', 'open'] as const
type TechniqueArticulation = (typeof TECHNIQUE_ARTICULATIONS)[number]
export const TECHNIQUE_CODES: Readonly<Record<TechniqueArticulation, string>> = {
  upbow: 'upbow',
  downbow: 'downbow',
  stopped: '+',
  open: 'o',
}

export interface GraceNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly appoggiatura?: true
}

export type Arpeggio = true | 'up' | 'down' | 'curved' | 'nonarp'
export type Glissando = 'straight' | 'wavy'

export type CurveSide = 'above' | 'below'
export type StemSide = 'up' | 'down'

export const BEAM_MARKS = ['join', 'break', 'start', 'secondary'] as const
export type BeamMark = (typeof BEAM_MARKS)[number]

export const PLAY_PASSES = [1, 2, 3, 4, 5, 6, 7, 8] as const
export type PlayPass = (typeof PLAY_PASSES)[number]

export const playsOnPass = (marks: NoteMarks | undefined, pass: number): boolean =>
  marks?.passes === undefined || marks.passes.some((each) => each === pass)

export interface TupletRatio {
  readonly num: number
  readonly numbase: number
  readonly unit: number
}

export interface TextRun {
  readonly style: string
  readonly from?: number
  readonly to?: number
}

export type BeamletSide = 'left' | 'right'

type Feather = 'accel' | 'rit'

export interface NoteMarks extends FingerMarks {
  readonly articulations?: readonly Articulation[]
  readonly articSide?: CurveSide
  readonly tieSide?: CurveSide
  readonly tupletSide?: CurveSide
  readonly ratio?: TupletRatio
  readonly ornament?: Ornament
  readonly arpeggio?: Arpeggio
  readonly octave?: OctaveLine
  readonly bracket?: BracketLine
  readonly lineWords?: string
  readonly lineWordsAt?: LineWordsPlace
  readonly upright?: UprightLine
  readonly glissando?: Glissando
  readonly twoNoteTremolo?: TremoloStrokes
  readonly dynamic?: Dynamic
  readonly dynamicQualifier?: DynamicQualifier
  readonly dynamicWords?: string
  readonly dynamicWordsFirst?: true
  readonly expression?: Expression
  readonly tempoQualifier?: TempoQualifier
  readonly grace?: readonly GraceNote[]
  readonly tempoEquation?: TempoEquation
  readonly swing?: SwingMark
  readonly numeral?: string
  readonly nashville?: string
  readonly figures?: string
  readonly text?: string
  readonly textStyle?: string
  readonly textRuns?: readonly TextRun[]
  readonly textBox?: true
  readonly textErase?: true
  readonly textBelow?: true
  readonly textSystem?: true
  readonly step?: string
  readonly stem?: StemSide
  readonly beam?: BeamMark
  readonly head?: Notehead
  readonly ink?: Ink
  readonly fermataHold?: FermataHold
  readonly trillAccidental?: TrillAccidental
  readonly trillUpper?: true
  readonly finalSpeed?: FinalSpeed
  readonly level?: NoteLevel
  readonly markSize?: MarkSize
  readonly quarter?: QuarterTone
  readonly microtone?: Microtone
  readonly natural?: true
  readonly cue?: true
  readonly mute?: true
  readonly velocity?: number
  readonly slash?: SlashKind
  readonly laissezVibrer?: true
  readonly forced?: true
  readonly noStem?: true
  readonly noHead?: true
  readonly tieDashed?: true
  readonly tupletNoNumber?: true
  readonly dynamicEditorial?: true
  readonly dynamicLinked?: true
  readonly dynamicVoice?: true
  readonly beamCentred?: true
  readonly beamlet?: BeamletSide
  readonly tupletNoBracket?: true
  readonly noAccid?: true
  readonly uncautioned?: true
  readonly feather?: Feather
  readonly tieIn?: true
  readonly passes?: readonly PlayPass[]
  readonly hidden?: readonly string[]
  readonly answers?: readonly string[]
  readonly offset?: PartOffsets
}

export const DYNAMIC_MARKS = [
  'dynamic',
  'dynamicQualifier',
  'dynamicWords',
  'dynamicWordsFirst',
  'dynamicEditorial',
  'dynamicLinked',
  'dynamicVoice',
] as const satisfies readonly (keyof NoteMarks)[]

export const WORD_MARKS = [
  'text',
  'textStyle',
  'textRuns',
  'textBox',
  'textErase',
  'textBelow',
  'textSystem',
  'expression',
  'tempoQualifier',
  'tempoEquation',
] as const satisfies readonly (keyof NoteMarks)[]

const OF_THE_BEAT = new Set<string>([
  ...DYNAMIC_MARKS,
  ...WORD_MARKS,
  'swing',
  'numeral',
  'nashville',
  'figures',
])

export const isOfTheBeat = (kind: string): boolean => OF_THE_BEAT.has(kind)

export function beatMarks(all: readonly (NoteMarks | undefined)[]): NoteMarks | undefined {
  const own = all.flatMap((marks) =>
    Object.entries(marks ?? {}).filter(([kind]) => isOfTheBeat(kind)),
  )
  if (own.length === 0) return undefined
  const kinds = (set: 'hidden' | 'answers') => [
    ...new Set(all.flatMap((marks) => marks?.[set] ?? []).filter(isOfTheBeat)),
  ]
  const [hidden, answers] = [kinds('hidden'), kinds('answers')]
  const offset = Object.fromEntries(
    all.flatMap((marks) =>
      Object.entries(marks?.offset ?? {}).filter(([kind]) => isOfTheBeat(kind)),
    ),
  )
  return {
    ...Object.fromEntries(own),
    ...(hidden.length > 0 ? { hidden } : {}),
    ...(answers.length > 0 ? { answers } : {}),
    ...(Object.keys(offset).length > 0 ? { offset } : {}),
  }
}

const OCTAVE_SHIFT: Readonly<Record<OctaveLine, number>> = {
  '8va': -12,
  '8vb': 12,
  '15ma': -24,
  '15mb': 24,
  '22ma': -36,
  '22mb': 36,
}

export const writtenShift = (marks: NoteMarks | undefined): number =>
  marks?.octave ? OCTAVE_SHIFT[marks.octave] : 0

export const NOTE_VELOCITY = { min: 1, max: 127 } as const

export const isNoteVelocity = (value: number): boolean =>
  Number.isInteger(value) && value >= NOTE_VELOCITY.min && value <= NOTE_VELOCITY.max

export type Crossing = 'above' | 'below'
