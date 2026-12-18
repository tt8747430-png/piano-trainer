import expressionRows from './data/expressions.json'
import type { TempoWord } from './tempo-words'
import type { SpelledNote } from './note'
import type { Midi } from './pitch'
import type { Finger } from './fingering'
import type { TempoEquation } from './time'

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
  'doit',
  'fall',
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
export const JAZZ_MARKS = ['scoop', 'plop', 'doit', 'fall'] as const
export type JazzMark = (typeof JAZZ_MARKS)[number]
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
const RIVALS: readonly (readonly Articulation[])[] = [
  FERMATAS,
  BREATHS,
  CAESURAS,
  ['upbow', 'downbow'],
  ['stopped', 'open'],
  ['scoop', 'plop'],
  ['doit', 'fall'],
]
export const rivalsOf = (articulation: Articulation): readonly Articulation[] =>
  RIVALS.find((group) => group.includes(articulation)) ?? [articulation]
export const fermataOf = (articulations: readonly Articulation[] | undefined): Fermata | null =>
  FERMATAS.find((each) => articulations?.includes(each)) ?? null
export const breathOf = (articulations: readonly Articulation[] | undefined): Breath | null =>
  BREATHS.find((each) => articulations?.includes(each)) ?? null
export const caesuraOf = (articulations: readonly Articulation[] | undefined): Caesura | null =>
  CAESURAS.find((each) => articulations?.includes(each)) ?? null

export const ORNAMENTS = [
  'trill',
  'mordent',
  'long-mordent',
  'lower-mordent',
  'turn',
  'inverted-turn',
  'slashed-turn',
  'haydn',
  'tremolo-1',
  'tremolo-2',
  'tremolo-3',
  'tremolo-4',
  'tremolo-5',
  'buzz-roll',
] as const
export type Ornament = (typeof ORNAMENTS)[number]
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
export type Paired = `${ForteSide}${PianoSide}` | `${PianoSide}${ForteSide}`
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

export const qualifiedDynamic = (dynamic: Dynamic, qualifier?: DynamicQualifier): string =>
  !qualifier
    ? dynamic
    : qualifiesAfter(qualifier)
      ? `${dynamic} ${QUALIFIER_TEXT[qualifier]}`
      : `${QUALIFIER_TEXT[qualifier]} ${dynamic}`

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

const tempoQualifiesAfter = (qualifier: TempoQualifier): boolean => qualifier.startsWith('non-')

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
  'line',
  'line-dashed',
  'line-arrow',
  'line-dashed-arrow',
  'line-wavy',
  'trill-line',
] as const
export type BracketLine = (typeof BRACKET_LINES)[number]
export type Hairpin = 'cresc' | 'dim' | 'end'

export const EXPRESSION_GROUP_IDS = [
  'character',
  'tempo',
  'technique',
  'conductor',
  'function',
] as const
export type ExpressionGroup = (typeof EXPRESSION_GROUP_IDS)[number]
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
  readonly name: ExpressionWords
  readonly meaning: ExpressionWords
}

interface ExpressionWords {
  readonly en: string
  readonly ru: string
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

export const EXPRESSION_GROUPS: Readonly<Record<ExpressionGroup, readonly Expression[]>> = {
  character: EXPRESSIONS.filter((each) => EXPRESSION_ENTRIES.get(each)?.group === 'character'),
  tempo: EXPRESSIONS.filter((each) => EXPRESSION_ENTRIES.get(each)?.group === 'tempo'),
  technique: EXPRESSIONS.filter((each) => EXPRESSION_ENTRIES.get(each)?.group === 'technique'),
  conductor: EXPRESSIONS.filter((each) => EXPRESSION_ENTRIES.get(each)?.group === 'conductor'),
  function: EXPRESSIONS.filter((each) => EXPRESSION_ENTRIES.get(each)?.group === 'function'),
}

export const isExpression = (value: unknown): value is Expression =>
  typeof value === 'string' && EXPRESSION_ENTRIES.has(value)

export const expressionWords = (expression: Expression): string =>
  EXPRESSION_ENTRIES.get(expression)?.words ?? expression

export const expressionName = (expression: Expression, locale: keyof ExpressionWords): string =>
  EXPRESSION_ENTRIES.get(expression)?.name[locale] ?? expression

export const expressionMeaning = (expression: Expression, locale: keyof ExpressionWords): string =>
  EXPRESSION_ENTRIES.get(expression)?.meaning[locale] ?? ''

export const expressionCode = (expression: Expression): string =>
  EXPRESSION_ENTRIES.get(expression)?.code ?? expression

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

export const MICROTONE_SMUFL: Readonly<Record<Microtone, string>> = {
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
}
type SlashKind = 'beat' | 'rhythm'

export const NOTEHEADS = ['cross', 'diamond', 'slash', 'triangle', 'square', 'bracketed'] as const
export type Notehead = (typeof NOTEHEADS)[number]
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
export type TechniqueArticulation = (typeof TECHNIQUE_ARTICULATIONS)[number]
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

export type Arpeggio = true | 'up' | 'down' | 'nonarp'

export type SlurStart = true | CurveSide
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

export interface NoteMarks {
  readonly articulations?: readonly Articulation[]
  readonly articSide?: CurveSide
  readonly tieSide?: CurveSide
  readonly tupletSide?: CurveSide
  readonly ratio?: TupletRatio
  readonly ornament?: Ornament
  readonly arpeggio?: Arpeggio
  readonly slurStart?: SlurStart
  readonly slurEnd?: true
  readonly octave?: OctaveLine
  readonly bracket?: BracketLine
  readonly glissando?: true
  readonly twoNoteTremolo?: TremoloStrokes
  readonly dynamic?: Dynamic
  readonly dynamicQualifier?: DynamicQualifier
  readonly dynamicWords?: string
  readonly hairpin?: Hairpin
  readonly expression?: Expression
  readonly tempoQualifier?: TempoQualifier
  readonly grace?: readonly GraceNote[]
  readonly tempo?: number
  readonly tempoWord?: TempoWord
  readonly tempoEquation?: TempoEquation
  readonly swing?: SwingMark
  readonly numeral?: string
  readonly nashville?: string
  readonly figures?: string
  readonly text?: string
  readonly textBox?: true
  readonly textBold?: true
  readonly textItalic?: true
  readonly textErase?: true
  readonly textBelow?: true
  readonly textUnderline?: true
  readonly textStrike?: true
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
  readonly slash?: SlashKind
  readonly laissezVibrer?: true
  readonly forced?: true
  readonly noStem?: true
  readonly noHead?: true
  readonly slurDashed?: true
  readonly tieDashed?: true
  readonly niente?: true
  readonly fingerCautionary?: true
  readonly tempoApprox?: true
  readonly hairpinWords?: true
  readonly tupletNoNumber?: true
  readonly dynamicEditorial?: true
  readonly dynamicLinked?: true
  readonly beamCentred?: true
  readonly beamletLeft?: true
  readonly beamletRight?: true
  readonly tupletNoBracket?: true
  readonly pocoAPoco?: true
  readonly hairpinPoco?: true
  readonly hairpinMolto?: true
  readonly tempoTextOnly?: true
  readonly noAccid?: true
  readonly fingerTo?: Finger
  readonly uncautioned?: true
  readonly featherAccel?: true
  readonly featherRit?: true
  readonly tieIn?: true
  readonly passes?: readonly PlayPass[]
  readonly hidden?: readonly string[]
  readonly offsets?: Readonly<Record<string, number>>
  readonly shifts?: Readonly<Record<string, number>>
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
