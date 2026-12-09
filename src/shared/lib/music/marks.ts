import type { SpelledNote } from './note'
import type { Midi } from './pitch'

export const ARTICULATIONS = [
  'staccato',
  'staccatissimo',
  'accent',
  'tenuto',
  'portato',
  'marcato',
  'fermata',
  'breath',
  'caesura',
] as const
export type Articulation = (typeof ARTICULATIONS)[number]
export const ON_THE_NOTE: readonly Articulation[] = [
  'staccato',
  'staccatissimo',
  'accent',
  'tenuto',
  'portato',
  'marcato',
]

export const ORNAMENTS = [
  'trill',
  'mordent',
  'lower-mordent',
  'turn',
  'inverted-turn',
  'tremolo-1',
  'tremolo-2',
  'tremolo-3',
] as const
export type Ornament = (typeof ORNAMENTS)[number]
export const TREMOLO_STROKES = [1, 2, 3] as const
export type TremoloStrokes = (typeof TREMOLO_STROKES)[number]

export const tremoloStrokes = (ornament: Ornament | undefined): TremoloStrokes | null =>
  ornament === 'tremolo-1' ? 1 : ornament === 'tremolo-2' ? 2 : ornament === 'tremolo-3' ? 3 : null

export const LEVELS = ['ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff'] as const
export const ACCENTS = ['sf', 'sfz', 'sffz', 'fz', 'rf', 'rfz', 'fp', 'sfp', 'sfpp', 'pf'] as const
export const DYNAMICS = [...LEVELS, ...ACCENTS] as const
export type Dynamic = (typeof DYNAMICS)[number]

export const OCTAVE_LINES = ['8va', '8vb', '15ma', '15mb'] as const
export type OctaveLine = (typeof OCTAVE_LINES)[number]

export const HAIRPINS = ['cresc', 'dim', 'end'] as const
export type Hairpin = (typeof HAIRPINS)[number]

export const EXPRESSION_GROUPS = {
  character: [
    'dolce',
    'cantabile',
    'espressivo',
    'leggiero',
    'agitato',
    'animato',
    'con-brio',
    'con-fuoco',
    'con-moto',
    'con-amore',
    'doloroso',
    'energico',
    'grazioso',
    'maestoso',
    'risoluto',
    'scherzando',
    'sostenuto',
    'tranquillo',
  ],
  tempo: ['rit', 'rall', 'accel', 'a-tempo', 'riten', 'stringendo', 'rubato'],
  technique: ['legato', 'simile', 'md', 'ms'],
} as const
export type ExpressionGroup = keyof typeof EXPRESSION_GROUPS
export const EXPRESSION_GROUP_IDS = [
  'character',
  'tempo',
  'technique',
] as const satisfies readonly ExpressionGroup[]
export const EXPRESSIONS = [
  ...EXPRESSION_GROUPS.character,
  ...EXPRESSION_GROUPS.tempo,
  ...EXPRESSION_GROUPS.technique,
] as const
export type Expression = (typeof EXPRESSIONS)[number]
export const EXPRESSION_TEXT: Readonly<Record<Expression, string>> = {
  dolce: 'dolce',
  cantabile: 'cantabile',
  espressivo: 'espress.',
  leggiero: 'leggiero',
  agitato: 'agitato',
  animato: 'animato',
  'con-brio': 'con brio',
  'con-fuoco': 'con fuoco',
  'con-moto': 'con moto',
  'con-amore': 'con amore',
  doloroso: 'doloroso',
  energico: 'energico',
  grazioso: 'grazioso',
  maestoso: 'maestoso',
  risoluto: 'risoluto',
  scherzando: 'scherzando',
  sostenuto: 'sost.',
  tranquillo: 'tranquillo',
  rit: 'rit.',
  rall: 'rall.',
  accel: 'accel.',
  'a-tempo': 'a tempo',
  riten: 'riten.',
  stringendo: 'string.',
  rubato: 'rubato',
  legato: 'legato',
  simile: 'simile',
  md: 'm.d.',
  ms: 'm.s.',
}

export const SWING_MARKS = ['eighths', 'sixteenths', 'straight'] as const
export type SwingMark = (typeof SWING_MARKS)[number]
export const SWING_TEXT: Readonly<Record<SwingMark, string>> = {
  eighths: 'Swing \u{1D160}\u{1D160}',
  sixteenths: 'Swing \u{1D161}\u{1D161}',
  straight: 'Straight',
}

export const PEDALS = ['down', 'up', 'change'] as const
export type Pedal = (typeof PEDALS)[number]

export interface GraceNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly appoggiatura?: true
}

export type Arpeggio = true | 'up' | 'down'

export type SlurStart = true | CurveSide
export type CurveSide = 'above' | 'below'
export type StemSide = 'up' | 'down'

export type BeamMark = 'join' | 'break'

export interface NoteMarks {
  readonly articulations?: readonly Articulation[]
  readonly articSide?: CurveSide
  readonly tieSide?: CurveSide
  readonly ornament?: Ornament
  readonly arpeggio?: Arpeggio
  readonly slurStart?: SlurStart
  readonly slurEnd?: true
  readonly octave?: OctaveLine
  readonly glissando?: true
  readonly twoNoteTremolo?: TremoloStrokes
  readonly dynamic?: Dynamic
  readonly hairpin?: Hairpin
  readonly expression?: Expression
  readonly grace?: readonly GraceNote[]
  readonly tempo?: number
  readonly swing?: SwingMark
  readonly numeral?: string
  readonly text?: string
  readonly step?: string
  readonly stem?: StemSide
  readonly beam?: BeamMark
}

const OCTAVE_SHIFT: Readonly<Record<OctaveLine, number>> = {
  '8va': -12,
  '8vb': 12,
  '15ma': -24,
  '15mb': 24,
}

export const writtenShift = (marks: NoteMarks | undefined): number =>
  marks?.octave ? OCTAVE_SHIFT[marks.octave] : 0
