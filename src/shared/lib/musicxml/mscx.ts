import { escapeXml } from '@piano/music/notation'
import { hundredths } from '../hundredths'
import { isItalicLyric, lyricJoins, lyricText, syllabicOf } from './lyric-text'
import {
  commonDivisor,
  ELISION,
  fingeringText,
  NO_CHORD_ENTRY,
  readChordEntry,
  readChordSymbol,
  QUALIFIER_TEXT,
  qualitySuffix,
  type ChordLook,
  type JazzMark,
  type SpelledNote,
} from '@piano/music'
import { ACCIDENTAL_BRACKETS, bracketsWritten } from './accidental-brackets'
import { readFingeringXml } from './fingering-text'
import { numberedBar } from './bar-numbers'
import { instrumentId } from './instrument-ids'
import { subtitleOf } from './credits'
import { jazzMscx, jazzXml, readJazz, readJazzMscx } from './jazz-lines'
import { harmonyLook, harmonyXml, NO_CHORD_TEXT, NO_CHORD_XML, readHarmony } from './harmony'
import {
  figuredBassMscx,
  figuredBassRun,
  readFiguredBass,
  readFiguredBassMscx,
  isWritten,
  type FigureRow,
} from './figured-bass'
import {
  APP_FIELD,
  LINE_TIE,
  BAROQUE_OF,
  FRAME_TEXT,
  isDashed,
  isUnseen,
  NO_BEAM,
  NOTE_TYPES,
  SOFTWARE,
  STEPS,
  UNSEEN_COLOUR,
  WORDED_LINE,
} from './tables'
import { signOfSymbol } from './signs-in-words'
import {
  fifthsMoved,
  shiftOn,
  shiftsAfter,
  shiftsIn,
  transpositionXml,
  UNTRANSPOSED,
  withinFifths,
  type StaffShifts,
  type Transposition,
} from './transposition'
import {
  XmlError,
  childAt,
  childOf,
  childrenOf,
  numberAt,
  parseXml,
  tag,
  text,
  textAt,
  rawText,
  textOf,
  elementsOf,
  type XmlElement,
} from './xml'

interface Frac {
  readonly n: number
  readonly d: number
}

const frac = (n: number, d = 1): Frac => {
  if (!Number.isFinite(n) || !Number.isFinite(d)) throw new XmlError('A length is not a number')
  const g = commonDivisor(n, d) || 1
  return d < 0 ? { n: -n / g, d: -d / g } : { n: n / g, d: d / g }
}
const add = (a: Frac, b: Frac) => frac(a.n * b.d + b.n * a.d, a.d * b.d)
const sub = (a: Frac, b: Frac) => frac(a.n * b.d - b.n * a.d, a.d * b.d)
const mul = (a: Frac, b: Frac) => frac(a.n * b.n, a.d * b.d)
const less = (a: Frac, b: Frac) => a.n * b.d < b.n * a.d
const ZERO = frac(0)
const fracText = (f: Frac) => `${f.n}/${f.d}`
const readFrac = (value: string | undefined): Frac | undefined => {
  const match = /^(-?\d+)\/(\d+)$/.exec(value?.trim() ?? '')
  return match ? frac(Number(match[1]), Number(match[2])) : undefined
}

const VALUES: readonly (readonly [string, Frac])[] = NOTE_TYPES.filter(
  ([name]) => name !== 'maxima',
).map(([name, wholes]) => [name, wholes < 1 ? frac(1, 1 / wholes) : frac(wholes)])
const valueLength = (type: string) => VALUES.find(([name]) => name === type)?.[1]
const dotted = (length: Frac, dots: number) => {
  let total = length
  let added = length
  for (let dot = 0; dot < dots; dot += 1) {
    added = mul(added, frac(1, 2))
    total = add(total, added)
  }
  return total
}

const LINE = 'FCGDAEB'
const tpcOf = (letter: string, alter: number) => LINE.indexOf(letter) - 1 + 7 * (alter + 2)
const spelledOf = (tpc: number): { letter: string; alter: number } => ({
  letter: LINE[(((tpc + 1) % 7) + 7) % 7] ?? 'C',
  alter: Math.floor((tpc + 1) / 7) - 2,
})
const TPC_RANGE = { least: -1, most: 33 }
const KEY_RANGE = { least: -7, most: 7 }
const tpcMoved = (tpc: number, fifths: number) =>
  withinFifths(tpc + fifths, TPC_RANGE.least, TPC_RANGE.most)
const keyMoved = (key: number, fifths: number) =>
  withinFifths(key + fifths, KEY_RANGE.least, KEY_RANGE.most)

const CLEFS: Readonly<Record<string, readonly [string, number, number]>> = {
  G: ['G', 2, 0],
  G8vb: ['G', 2, -1],
  G8va: ['G', 2, 1],
  G15mb: ['G', 2, -2],
  G15ma: ['G', 2, 2],
  G_1: ['G', 1, 0],
  F: ['F', 4, 0],
  F8vb: ['F', 4, -1],
  F8va: ['F', 4, 1],
  F15mb: ['F', 4, -2],
  F15ma: ['F', 4, 2],
  F3: ['F', 3, 0],
  F_B: ['F', 3, 0],
  F_C: ['F', 5, 0],
  C1: ['C', 1, 0],
  C2: ['C', 2, 0],
  C3: ['C', 3, 0],
  C4: ['C', 4, 0],
  C4_8VB: ['C', 4, -1],
  C5: ['C', 5, 0],
  PERC: ['percussion', 2, 0],
  TAB: ['TAB', 5, 0],
  TAB_SERIF: ['TAB', 5, 0],
  TAB4: ['TAB', 4, 0],
  TAB4_SERIF: ['TAB', 4, 0],
}
const clefName = (sign: string, line: number, octave: number): string => {
  if (sign === 'percussion') return 'PERC'
  const named = Object.entries(CLEFS).find(
    ([, form]) => form[0] === sign && form[1] === line && form[2] === octave,
  )?.[0]
  if (named) return named
  if (octave !== 0) return clefName(sign, line, 0)
  return sign === 'F' ? 'F' : 'G'
}

const ARTICULATIONS: Readonly<Record<string, string>> = {
  staccato: 'articStaccato',
  staccatissimo: 'articStaccatissimo',
  accent: 'articAccent',
  tenuto: 'articTenuto',
  'strong-accent': 'articMarcato',
  'detached-legato': 'articTenutoStaccato',
  stress: 'articStress',
  unstress: 'articUnstress',
}

const ARTICULATIONS_JOINED: Readonly<Record<string, readonly string[]>> = {
  articAccentStaccato: ['accent', 'staccato'],
  articMarcatoStaccato: ['strong-accent', 'staccato'],
  articMarcatoTenuto: ['strong-accent', 'tenuto'],
  articTenutoAccent: ['tenuto', 'accent'],
  articStaccatissimoWedge: ['staccatissimo'],
  articStaccatissimoStroke: ['staccatissimo'],
}

const TECHNICAL: Readonly<Record<string, string>> = {
  'up-bow': 'stringsUpBow',
  'down-bow': 'stringsDownBow',
  stopped: 'brassMuteClosed',
  open: 'brassMuteOpen',
}

const FERMATAS: Readonly<Record<string, string>> = {
  normal: 'fermata',
  'double-angled': 'fermataVeryShort',
  angled: 'fermataShort',
  square: 'fermataLong',
  'double-square': 'fermataVeryLong',
  'half-curve': 'fermataShortHenze',
  'double-dot': 'fermataLongHenze',
}

const BREATHS: Readonly<Record<string, string>> = {
  comma: 'breathMarkComma',
  tick: 'breathMarkTick',
  upbow: 'breathMarkUpbow',
  salzedo: 'breathMarkSalzedo',
}

const CAESURAS: Readonly<Record<string, string>> = {
  normal: 'caesura',
  thick: 'caesuraThick',
  short: 'caesuraShort',
  curved: 'caesuraCurved',
  single: 'caesuraSingleStroke',
}

const sideless = (symbol: string) => symbol.replace(/(Above|Below)$/, '')
const nameOf = (symbols: Readonly<Record<string, string>>, symbol: string) =>
  Object.entries(symbols).find(([, each]) => each === symbol)?.[0]

function articulationsOf(subtype: string): readonly string[] {
  const symbol = sideless(subtype)
  const name = nameOf(ARTICULATIONS, symbol)
  return name ? [name] : (ARTICULATIONS_JOINED[symbol] ?? [])
}

const isTechnical = (symbol: string): boolean => nameOf(TECHNICAL, sideless(symbol)) !== undefined

const symbolsOn = (chord: XmlElement): readonly string[] =>
  childrenOf(chord, 'Articulation').map((each) => textAt(each, 'subtype') ?? '')

function articulationsXml(symbols: readonly string[], ...others: readonly string[]): string {
  const written = symbols.flatMap((symbol) => {
    const names = articulationsOf(symbol)
    return names.length > 0
      ? names.map((name) => `<${name}/>`)
      : [text('other-articulation', sideless(symbol))]
  })
  const all = [...written, ...others]
  return all.length > 0 ? tag('articulations', {}, ...all) : ''
}

function fingeringsXml(note: XmlElement): string {
  const fingers = childrenOf(note, 'Fingering').flatMap((each) => textAt(each, 'text') ?? [])
  return fingers.length > 0
    ? tag('technical', {}, ...fingers.map((each) => text('fingering', each)))
    : ''
}

const TRILL_MARK = '<trill-mark/>'

const startsTrill = (spanner: XmlElement): boolean =>
  spanner.attrs.type === 'Trill' && childOf(spanner, 'next') !== undefined

const fermataXml = (shape: string) =>
  tag('fermata', { type: 'upright' }, shape === 'normal' ? '' : shape)
const fermataMscx = (shape: string) =>
  tag('Fermata', {}, text('subtype', `${FERMATAS[shape] ?? 'fermata'}Above`))

function breathXml(element: XmlElement): string {
  const symbol = textAt(element, 'symbol') ?? textAt(element, 'subtype') ?? ''
  const caesura = nameOf(CAESURAS, symbol)
  if (caesura) return text('caesura', caesura)
  return text('breath-mark', nameOf(BREATHS, symbol) ?? 'comma')
}

function breathMscx(mark: XmlElement): string | undefined {
  const symbols =
    mark.name === 'breath-mark' ? BREATHS : mark.name === 'caesura' ? CAESURAS : undefined
  if (!symbols) return undefined
  const [plain = ''] = Object.values(symbols)
  return tag('Breath', {}, text('symbol', symbols[textOf(mark)] ?? plain))
}

function breathsAfter(voice: XmlElement, chord: XmlElement): readonly XmlElement[] {
  const found: XmlElement[] = []
  for (const next of voice.children.slice(voice.children.indexOf(chord) + 1)) {
    if (typeof next === 'string') continue
    if (isNote(next)) break
    if (next.name === 'Breath') found.push(next)
  }
  return found
}

const lineStyleOf = (line: XmlElement | undefined) => {
  const style = (line && textAt(line, 'lineStyle')) ?? 'solid'
  return LINE_STYLES[style] ?? (/^\d+$/.test(style) ? 'solid' : style)
}
const THICK_LINE = 0.55
const WORD_LINES: ReadonlySet<string> = new Set(['TextLine', 'GradualTempoChange'])
const HAIRPIN_WORDS: Readonly<Record<string, string>> = { '2': 'cresc.', '3': 'dim.' }

const BEAT_SYMBOLS: Readonly<Record<string, string>> = {
  breve: 'metNoteDoubleWhole',
  whole: 'metNoteWhole',
  half: 'metNoteHalfUp',
  quarter: 'metNoteQuarterUp',
  eighth: 'metNote8thUp',
  '16th': 'metNote16thUp',
}

const BEAT_DOT = 'metAugmentationDot'

const symbolsIn = (element: XmlElement | undefined): readonly string[] =>
  element === undefined
    ? []
    : elementsOf(element).flatMap((each) =>
        each.name === 'sym' ? [textOf(each)] : symbolsIn(each),
      )

const beatUnitsOf = (symbol: string): readonly string[] =>
  Object.entries(BEAT_SYMBOLS).flatMap(([unit, each]) => (each === symbol ? [unit] : []))

const beatSymbolXml = (symbol: string): string =>
  symbol === BEAT_DOT
    ? '<beat-unit-dot/>'
    : beatUnitsOf(symbol)
        .map((unit) => text('beat-unit', unit))
        .join('')

const ORNAMENTS: Readonly<Record<string, string>> = {
  'trill-mark': 'ornamentTrill',
  'inverted-mordent': 'ornamentShortTrill',
  mordent: 'ornamentMordent',
  turn: 'ornamentTurn',
  'inverted-turn': 'ornamentTurnInverted',
  haydn: 'ornamentHaydn',
  schleifer: 'ornamentPrecompSlide',
  'delayed-turn': 'ornamentTurn',
  'delayed-inverted-turn': 'ornamentTurnInverted',
}
const ORNAMENTS_VARIED: Readonly<
  Record<string, { readonly name: string; readonly attrs: Readonly<Record<string, string>> }>
> = {
  ornamentTremblement: { name: 'inverted-mordent', attrs: { long: 'yes' } },
  ornamentTurnSlash: { name: 'turn', attrs: { slash: 'yes' } },
}
const otherOrnament = (symbol: string): string => tag('other-ornament', { smufl: symbol })

function ornamentsNamed(subtype: string, mordentsSwapped: boolean): readonly string[] {
  const symbol =
    subtype === 'ornamentMordentInverted'
      ? 'ornamentMordent'
      : subtype === 'ornamentMordent' && mordentsSwapped
        ? 'ornamentShortTrill'
        : subtype
  const varied = ORNAMENTS_VARIED[symbol]
  if (varied) return [tag(varied.name, varied.attrs)]
  const name = nameOf(ORNAMENTS, symbol)
  if (name) return [`<${name}/>`]
  return BAROQUE_OF.has(symbol) ? [otherOrnament(symbol)] : []
}
const ornamentMscx = (mark: XmlElement): string | undefined =>
  Object.entries(ORNAMENTS_VARIED).find(
    ([, { name, attrs }]) =>
      name === mark.name &&
      Object.entries(attrs).every(([key, value]) => mark.attrs[key] === value),
  )?.[0] ?? (mark.name === 'other-ornament' ? mark.attrs.smufl : ORNAMENTS[mark.name])

const STROKES = ['8', '16', '32', '64']

const OTTAVAS: Readonly<Record<string, number>> = {
  '8va': 12,
  '8vb': -12,
  '15ma': 24,
  '15mb': -24,
  '22ma': 36,
  '22mb': -36,
}
const OTTAVA_SEMITONES: Readonly<Record<string, number>> = { 8: 12, 15: 24, 22: 36 }
const ottavaSize = (shift: number): string =>
  Object.entries(OTTAVA_SEMITONES).find(([, semitones]) => semitones === Math.abs(shift))?.[0] ??
  '8'

const QUARTER_TONES: Readonly<Record<string, string>> = {
  '0.5': 'accidentalQuarterToneSharpStein',
  '-0.5': 'accidentalQuarterToneFlatStein',
  '1.5': 'accidentalThreeQuarterTonesSharpStein',
  '-1.5': 'accidentalThreeQuarterTonesFlatZimmermann',
}

const NOTEHEADS: Readonly<Record<string, string>> = {
  x: 'cross',
  diamond: 'diamond',
  slash: 'slash',
  triangle: 'triangle-up',
  square: 'la',
}

const UNREAD_SIGNS: ReadonlySet<string> = new Set([
  'Ambitus',
  'Capo',
  'HarpPedalDiagram',
  'Image',
  'Sticking',
  'StringTunings',
  'Symbol',
  'TremoloBar',
])
const UNREAD_LINES: ReadonlySet<string> = new Set([
  'HarmonicMark',
  'LetRing',
  'PalmMute',
  'PickScrape',
  'Rasgueado',
  'Vibrato',
  'WhammyBar',
])

const LINE_STYLES: Readonly<Record<string, string>> = { '2': 'dashed', '3': 'dotted' }

const colourMscx = (hex: string) => {
  const [red, green, blue] = [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16))
  return tag('color', { r: red, g: green, b: blue, a: 255 })
}
const colourXml = (note: XmlElement): string | undefined => {
  const colour = childOf(note, 'color')
  return (
    colour &&
    `#${[colour.attrs.r, colour.attrs.g, colour.attrs.b]
      .map((part) =>
        Number(part ?? 0)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
      .toUpperCase()}`
  )
}

const DYNAMIC_LETTERS: Readonly<Record<string, string>> = {
  p: 'dynamicPiano',
  m: 'dynamicMezzo',
  f: 'dynamicForte',
  r: 'dynamicRinforzando',
  s: 'dynamicSforzando',
  z: 'dynamicZ',
  n: 'dynamicNiente',
}
const QUALIFIERS: ReadonlySet<string> = new Set(Object.values(QUALIFIER_TEXT))

interface DynamicPart {
  readonly level?: string
  readonly words?: string
}

function dynamicPartsOf(shown: XmlElement | undefined): readonly DynamicPart[] {
  const parts: DynamicPart[] = []
  const add = (part: DynamicPart) => {
    const last = parts.at(-1)
    if (part.level && last?.level) parts.splice(-1, 1, { level: last.level + part.level })
    else if (part.level || part.words) parts.push(part)
  }
  const walk = (node: XmlElement | string) => {
    if (typeof node === 'string') add({ words: node.trim() })
    else if (node.name === 'sym') add({ level: nameOf(DYNAMIC_LETTERS, textOf(node)) ?? '' })
    else node.children.forEach(walk)
  }
  shown?.children.forEach(walk)
  return parts
}

function dynamicTypes(element: XmlElement): readonly string[] {
  const kind = textAt(element, 'subtype') ?? ''
  const said = dynamicPartsOf(childOf(element, 'text'))
  const parts = said.some(({ level }) => level)
    ? said
    : DYNAMIC_MARKS.has(kind)
      ? [{ level: kind }]
      : []
  return parts.map(({ level, words = '' }) => {
    if (level)
      return tag(
        'dynamics',
        printed(element),
        DYNAMIC_MARKS.has(level) ? `<${level}/>` : text('other-dynamics', level),
      )
    return QUALIFIERS.has(words)
      ? tag('dynamics', {}, text('other-dynamics', words))
      : tag('words', { 'font-style': 'italic' }, escapeXml(words))
  })
}

const spacedWords = (words: string, before: boolean) =>
  words === '(' || words === ')' ? words : before ? `${words} ` : ` ${words}`

function dynamicMscx(kinds: readonly XmlElement[], unseen: string): string {
  const parts = kinds.flatMap((kind): DynamicPart[] => {
    if (kind.name === 'words') return [{ words: textOf(kind).trim() }]
    if (kind.name !== 'dynamics') return []
    return kind.children.flatMap((child): DynamicPart[] => {
      if (typeof child === 'string') return []
      const said = child.name === 'other-dynamics' ? textOf(child).trim() : child.name
      return [/^[pmfrszn]+$/.test(said) ? { level: said } : { words: said }]
    })
  })
  const level = parts.find((part) => part.level)?.level ?? ''
  const known = DYNAMIC_MARKS.has(level)
  const shown = parts
    .map((part, at) =>
      part.level
        ? [...part.level].map((letter) => text('sym', DYNAMIC_LETTERS[letter] ?? '')).join('')
        : tag('i', {}, escapeXml(spacedWords(part.words ?? '', at === 0))),
    )
    .join('')
  return tag(
    'Dynamic',
    {},
    unseen,
    text('subtype', known ? level : 'other-dynamics'),
    known && parts.length === 1 ? '' : tag('text', {}, shown),
  )
}

const JUMP_TARGETS: Readonly<Record<string, readonly [string, string, string]>> = {
  'D.C.': ['start', 'end', ''],
  'D.C. al Fine': ['start', 'fine', ''],
  'D.C. al Coda': ['start', 'coda', 'codab'],
  'D.S.': ['segno', 'end', ''],
  'D.S. al Fine': ['segno', 'fine', ''],
  'D.S. al Coda': ['segno', 'coda', 'codab'],
}

const BAR_STYLES: Readonly<Record<string, string>> = {
  'light-heavy': 'end',
  'light-light': 'double',
  dashed: 'dashed',
  dotted: 'dotted',
  heavy: 'heavy',
  'heavy-heavy': 'double-heavy',
  'heavy-light': 'reverse-end',
}
const SHORT_BAR_LINES: Readonly<Record<string, { readonly from: number; readonly to: number }>> = {
  tick: { from: -1, to: -7 },
  short: { from: 2, to: -2 },
}
const NO_BAR_LINE = 'none'

function barLineMscx(style: string): string | undefined {
  const subtype = BAR_STYLES[style]
  if (subtype) return text('subtype', subtype)
  if (style === NO_BAR_LINE) return text('subtype', 'normal') + text('visible', 0)
  const span = SHORT_BAR_LINES[style]
  return (
    span &&
    text('subtype', 'normal') + text('spanFromOffset', span.from) + text('spanToOffset', span.to)
  )
}

function barStyleOf(barLine: XmlElement): string | undefined {
  if (textAt(barLine, 'visible') === '0') return NO_BAR_LINE
  const named = nameOf(BAR_STYLES, textAt(barLine, 'subtype') ?? '')
  if (named) return named
  const from = numberAt(barLine, 'spanFromOffset') ?? 0
  const to = numberAt(barLine, 'spanToOffset') ?? 0
  return Object.keys(SHORT_BAR_LINES).find(
    (style) => SHORT_BAR_LINES[style]?.from === from && SHORT_BAR_LINES[style]?.to === to,
  )
}

const MARKERS = {
  segno: tag(
    'Marker',
    {},
    text('style', 'repeat_left'),
    tag('text', {}, '<sym>segno</sym>'),
    text('label', 'segno'),
  ),
  codab: tag(
    'Marker',
    {},
    text('style', 'repeat_left'),
    tag('text', {}, '<sym>coda</sym>'),
    text('label', 'codab'),
  ),
  coda: tag(
    'Marker',
    {},
    text('style', 'repeat_right'),
    text('text', 'To Coda'),
    text('label', 'coda'),
  ),
  fine: tag(
    'Marker',
    {},
    text('style', 'repeat_right'),
    text('text', 'Fine'),
    text('label', 'fine'),
  ),
}

const DYNAMIC_MARKS = new Set([
  'pppppp',
  'ppppp',
  'pppp',
  'ppp',
  'pp',
  'p',
  'mp',
  'mf',
  'f',
  'ff',
  'fff',
  'ffff',
  'fffff',
  'ffffff',
  'fp',
  'pf',
  'sf',
  'sfz',
  'sff',
  'sffz',
  'sfp',
  'sfpp',
  'rfz',
  'rf',
  'fz',
  'm',
  'r',
  's',
  'z',
  'n',
])

export const isMscx = (source: string): boolean =>
  /^\uFEFF?\s*(<\?[^>]*>\s*)*<museScore\b/.test(source)

interface VoiceEvent {
  readonly at: Frac
  readonly xml: string

  readonly length: Frac
}

const DIVISIONS = 480
const VOICES = 4

const EMPTY: XmlElement = { name: '', attrs: {}, children: [] }

const divisionsOf = (length: Frac) => Math.round((length.n * 4 * DIVISIONS) / length.d)

const SYMBOLS_IN_TEXT: Readonly<Record<string, string>> = {
  lyricsElision: ELISION,
  accidentalFlat: '♭',
  accidentalNatural: '♮',
  accidentalSharp: '♯',
  functionMinus: '-',
}
const symbolText = (symbol: XmlElement): string => SYMBOLS_IN_TEXT[textOf(symbol)] ?? ''

function markText(element: XmlElement | undefined): string {
  if (!element) return ''
  const walk = (node: XmlElement | string): string =>
    typeof node === 'string'
      ? node
      : node.name === 'br'
        ? '\n'
        : node.name === 'sym'
          ? symbolText(node)
          : node.children.map(walk).join('')
  return element.children.map(walk).join('').trim()
}

const plainText = (element: XmlElement | undefined) => markText(element).replace(/\s+/g, ' ')

const BEAT_MARK = /[\uE000-\uF8FF♩♪=]|\uD834[\uDD5C-\uDD61]/
const PRINTED_SPEED = /=\s*(c\.\s*)?(\d+(?:\.\d+)?(?:\s*[-–]\s*\d+(?:\.\d+)?)?)/

const SHOWN_NUMBERS = ['actual', 'both', 'none']
const TUPLET_SIDES = ['above', 'below']

const BRACKETED_ACCIDENTALS: Readonly<Record<string, string>> = {
  'flat-flat': 'accidentalDoubleFlat',
  flat: 'accidentalFlat',
  natural: 'accidentalNatural',
  sharp: 'accidentalSharp',
  'double-sharp': 'accidentalDoubleSharp',
}

function tupletLookOf(start: XmlElement | undefined): string {
  const number = SHOWN_NUMBERS.indexOf(start?.attrs['show-number'] ?? '')
  const side = TUPLET_SIDES.indexOf(start?.attrs.placement ?? '')
  return [
    side < 0 ? '' : text('direction', side + 1),
    number > 0 ? text('numberType', number) : '',
    start?.attrs.bracket === 'no' ? text('bracketType', 2) : '',
  ].join('')
}

function bracketedAccidental(note: XmlElement): string {
  const accidental = childOf(note, 'Accidental')
  if (!accidental || isHidden(accidental)) return ''
  const drawn = textAt(accidental, 'bracket')
  const brackets = ACCIDENTAL_BRACKETS.find(({ museScore }) => museScore === drawn)
  const subtype = textAt(accidental, 'subtype')
  const name = Object.entries(BRACKETED_ACCIDENTALS).find(([, each]) => each === subtype)?.[0]
  return name && brackets ? text('accidental', name, { [brackets.attribute]: 'yes' }) : ''
}

function tempoSaid(element: XmlElement | undefined) {
  const walk = (node: XmlElement | string): string =>
    typeof node === 'string' ? node : node.name === 'sym' ? '=' : node.children.map(walk).join('')
  const [words = '', ...mark] = (element?.children ?? []).map(walk).join('').split(BEAT_MARK)
  return {
    words: words.replace(/[\s([]+$/, '').trim(),
    marked: mark.length > 0,
    bracketed: mark.length > 0 && /[([]\s*$/.test(words),
  }
}

interface TupletRead {
  readonly actual: number
  readonly normal: number
  readonly base: string | undefined
  readonly baseDots: number
}

interface TimedElement {
  readonly element: XmlElement
  readonly at: Frac
  readonly length: Frac
  readonly tuplets: readonly TupletRead[]
  readonly endsTuplet: boolean
}

const isNote = ({ name }: XmlElement): boolean => name === 'Chord' || name === 'Rest'
const isGrace = (chord: XmlElement): boolean => GRACE.some((kind) => childOf(chord, kind))

function writtenLength(element: XmlElement): Frac {
  if (!isNote(element) || isGrace(element)) return ZERO
  const type = textAt(element, 'durationType') ?? 'quarter'
  return (
    readFrac(textAt(element, 'duration')) ??
    (type === 'measure'
      ? frac(1)
      : dotted(valueLength(type) ?? frac(1, 4), numberAt(element, 'dots') ?? 0))
  )
}

const ratioOf = (tuplets: readonly TupletRead[]): Frac =>
  tuplets.reduce((ratio, { normal, actual }) => mul(ratio, frac(normal, actual)), frac(1))

function timedIn(voice: XmlElement): readonly TimedElement[] {
  const elements = elementsOf(voice)
  let at = ZERO
  let tuplets: readonly TupletRead[] = []
  return elements.map((element, place) => {
    if (element.name === 'Tuplet')
      tuplets = [
        ...tuplets,
        {
          actual: numberAt(element, 'actualNotes') ?? 3,
          normal: numberAt(element, 'normalNotes') ?? 2,
          base: textAt(element, 'baseNote'),
          baseDots: numberAt(element, 'baseDots') ?? 0,
        },
      ]
    if (element.name === 'endTuplet') tuplets = tuplets.slice(0, -1)
    const length = mul(writtenLength(element), ratioOf(tuplets))
    const after = elements.slice(place + 1)
    const next = after.findIndex(isNote)
    const closed = (next < 0 ? after : after.slice(0, next)).filter(
      ({ name }) => name === 'endTuplet',
    )
    const endsTuplet = tuplets.length > 0 && closed.length >= tuplets.length
    const timed = { element, at, length, tuplets, endsTuplet }
    at = add(
      at,
      element.name === 'location' ? (readFrac(textAt(element, 'fractions')) ?? ZERO) : length,
    )
    return timed
  })
}

const isHidden = (element: XmlElement): boolean => textAt(element, 'visible') === '0'

const printed = (element: XmlElement): { 'print-object'?: 'no' } =>
  isHidden(element) ? { 'print-object': 'no' } : {}

const colouredAway = (element: XmlElement): { color?: string } =>
  isHidden(element) ? { color: UNSEEN_COLOUR } : {}

const SOLID_LINE = '0'
const DASHED_LINE = 2

interface CurveLook {
  readonly side?: 'above' | 'below'
  readonly dashed: boolean
}

function curveLookOf(curve: XmlElement | undefined): CurveLook {
  const up = curve && textAt(curve, 'up')
  return {
    ...(up === 'up' ? { side: 'above' } : up === 'down' ? { side: 'below' } : {}),
    dashed: ((curve && textAt(curve, 'lineType')) ?? SOLID_LINE) !== SOLID_LINE,
  }
}

const sideIn = (written: string | undefined, above: string, below: string) =>
  written === above
    ? { side: 'above' as const }
    : written === below
      ? { side: 'below' as const }
      : {}

const LINE_TIE_LAYER = '5001'

const isLineTie = (spanner: XmlElement): boolean =>
  spanner.attrs.type === 'Tie' && textAt(spanner, 'Tie', 'z') === LINE_TIE_LAYER

const curveMscx = ({ side, dashed }: CurveLook): string =>
  (side ? text('up', side === 'above' ? 'up' : 'down') : '') +
  (dashed ? text('lineType', DASHED_LINE) : '')

function isStyled(element: XmlElement, property: 'bold' | 'italic', byDefault: boolean): boolean {
  const name = property === 'bold' ? 'b' : 'i'
  const plain = (node: XmlElement | string): string =>
    typeof node === 'string' ? node : node.name === name ? '' : node.children.map(plain).join('')
  const shown = childOf(element, 'text')
  const set = textAt(element, property)
  return (
    (set === undefined ? byDefault : set === '1') ||
    (shown?.children ?? []).map(plain).join('').trim() === ''
  )
}

interface StyledPiece {
  readonly text: string
  readonly bold: boolean
  readonly italic: boolean
}

function styledPieces(element: XmlElement, expression: boolean): StyledPiece[] {
  const bold = isStyled(element, 'bold', false)
  const italic = isStyled(element, 'italic', expression)
  const pieces: StyledPiece[] = []
  const add = (text: string, look: Omit<StyledPiece, 'text'>) => {
    const before = pieces.at(-1)
    if (before?.bold === look.bold && before.italic === look.italic)
      pieces.splice(-1, 1, { ...before, text: before.text + text })
    else pieces.push({ text, ...look })
  }
  const walk = (node: XmlElement | string, look: Omit<StyledPiece, 'text'>) => {
    if (typeof node === 'string') add(node, look)
    else if (node.name === 'br') add('\n', look)
    else if (node.name === 'sym') add(symbolText(node) || signOfSymbol(textOf(node)), look)
    else
      for (const child of node.children)
        walk(child, {
          bold: look.bold || node.name === 'b',
          italic: look.italic || node.name === 'i',
        })
  }
  for (const node of childOf(element, 'text')?.children ?? []) walk(node, { bold, italic })
  const [only, ...rest] = pieces
  return only && rest.length === 0 ? [{ ...only, text: only.text.trim() }] : pieces
}

const SYLLABIC = new Set(['single', 'begin', 'middle', 'end'])

const BEAM_OF_MODE: ReadonlyMap<string, string> = new Map([
  ['begin', 'begin'],
  ['mid', 'continue'],
  ['end', 'end'],
  ['no', NO_BEAM],
])
const FLAGGED: ReadonlySet<string> = new Set(['eighth', '16th', '32nd', '64th', '128th'])
function beamMscx(note: XmlElement, type: string): string {
  if (!FLAGGED.has(type)) return ''
  const beam = textAt(note, 'beam') ?? NO_BEAM
  const mode = [...BEAM_OF_MODE].find(([, each]) => each === beam)?.[0]
  return mode ? text('BeamMode', mode) : ''
}

const OLDEST_VERSION = 3

export class OldMuseScoreError extends Error {
  override readonly name = 'OldMuseScoreError'
}

const showsConcertPitch = (holder: XmlElement): boolean =>
  textAt(holder, 'Style', 'concertPitch') === '1'

export function mscxToMusicXml(source: string, style?: string): string {
  const root = parseXml(source)
  if (Number.parseFloat(root.attrs.version ?? '') < OLDEST_VERSION)
    throw new OldMuseScoreError(`MuseScore ${root.attrs.version} keeps its notes another way`)
  const score = childOf(root, 'Score') ?? root
  const concert = showsConcertPitch(style === undefined ? score : parseXml(style))
  const meta = new Map(
    childrenOf(score, 'metaTag').map((element) => [element.attrs.name ?? '', textOf(element)]),
  )
  const repeated = childrenOf(score, 'Staff').map(withBarsRepeated)
  const staves = repeated.map(({ staff }) => staff)
  const barRepeats = repeatedInAll(repeated)
  const mordentsSwapped = Number.parseFloat(textAt(root, 'programVersion') ?? '') < 3.6
  const framed = elementsOf(staves[0] ?? EMPTY)
    .filter(({ name }) => FRAMES.has(name))
    .flatMap((frame) => childrenOf(frame, 'Text'))
  const inHeader = new Set<XmlElement>()

  const frameText = (...styles: string[]) => {
    const found = framed.find((element) =>
      styles.includes((textAt(element, 'style') ?? '').toLowerCase()),
    )
    if (!found) return ''
    inHeader.add(found)
    return markText(childOf(found, 'text'))
  }
  const framedTitle = frameText('title')
  const title = meta.get('workTitle') || framedTitle
  const movement = meta.get('movementTitle') || title
  const subtitle = frameText('subtitle')
  const opus = meta.get('workNumber') ?? ''
  const framedComposer = frameText('composer')
  const composer = meta.get('composer') || framedComposer
  const framedLyricist = frameText('lyricist', 'poet')
  const lyricist = meta.get('lyricist') || framedLyricist
  const unplaced = framed
    .filter((element) => !inHeader.has(element))
    .map((element) => markText(childOf(element, 'text')))
    .filter(Boolean)
  const rights = meta.get('copyright') ?? ''
  const appData = meta.get(APP_META)

  const credits = CREDITS.map(([name, type]) => [type, meta.get(name) ?? ''] as const)

  const parts = childrenOf(score, 'Part')
  let next = 0
  const partStaves = parts.map((part) => {
    const count = Math.max(1, childrenOf(part, 'Staff').length)
    const own = staves.slice(next, next + count)
    next += count
    return own
  })

  const bracesNext = (at: number): boolean => {
    const own = childrenOf(parts[at] ?? EMPTY, 'Staff')
    return (
      own.length === 1 &&
      childrenOf(parts[at + 1] ?? EMPTY, 'Staff').length === 1 &&
      childrenOf(own[0] ?? EMPTY, 'bracket').some(
        ({ attrs }) => attrs.type === '1' && attrs.span === '2',
      )
    )
  }
  const partList = parts
    .map((part, index) => {
      const name = plainText(childAt(part, 'Instrument', 'longName'))
      const switches = instrumentSwitches(part, partStaves[index] ?? [])
      const sound =
        (switches.length > 0 ? name : undefined) ||
        (textAt(part, 'Instrument', 'trackName') ?? textAt(part, 'trackName') ?? name)
      return [
        bracesNext(index)
          ? tag('part-group', { type: 'start', number: 1 }, text('group-symbol', 'brace'))
          : '',
        tag(
          'score-part',
          { id: `P${index + 1}` },
          name ? text('part-name', name) : tag('part-name', { 'print-object': 'no' }),
          ...[sound, ...switches.map((each) => each.name)].map((each, place) =>
            each
              ? tag(
                  'score-instrument',
                  { id: instrumentId(`P${index + 1}`, place) },
                  text('instrument-name', each),
                )
              : '',
          ),
        ),
        bracesNext(index - 1) ? tag('part-group', { type: 'stop', number: 1 }) : '',
      ].join('')
    })
    .join('')

  const body = parts.map((part, index) =>
    partXml(part, partStaves[index] ?? [], `P${index + 1}`, {
      concert,
      barRepeats,
      mordentsSwapped,
    }),
  )
  const creators = [
    composer ? tag('creator', { type: 'composer' }, escapeXml(composer)) : '',
    lyricist ? tag('creator', { type: 'lyricist' }, escapeXml(lyricist)) : '',
    ...credits.map(([type, value]) => (value ? tag('creator', { type }, escapeXml(value)) : '')),
    rights ? tag('rights', {}, escapeXml(rights)) : '',
  ].join('')
  const origin = meta.get('source') ?? ''
  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="no"?>',
    '<score-partwise version="4.0">',
    title || opus
      ? tag(
          'work',
          {},
          opus ? text('work-number', opus) : '',
          title ? text('work-title', title) : '',
        )
      : '',
    movement ? text('movement-title', movement) : '',
    tag(
      'identification',
      {},
      creators,
      tag('encoding', {}, tag('supports', { element: 'beam', type: 'no' })),
      origin ? tag('source', {}, escapeXml(origin)) : '',
      appData === undefined
        ? ''
        : tag(
            'miscellaneous',
            {},
            tag('miscellaneous-field', { name: APP_FIELD }, escapeXml(appData)),
          ),
    ),
    tag('defaults', {}, '<concert-score/>'),
    subtitle
      ? tag('credit', { page: 1 }, text('credit-type', 'subtitle'), text('credit-words', subtitle))
      : '',
    ...unplaced.map((words) =>
      tag('credit', {}, text('credit-type', FRAME_TEXT), text('credit-words', words)),
    ),
    tag('part-list', {}, partList),
    ...body,
    '</score-partwise>',
    '',
  ].join('\n')
}

const FRAMES: ReadonlySet<string> = new Set(['VBox', 'HBox', 'TBox', 'FBox'])

const CREDITS: readonly (readonly [string, string])[] = [
  ['arranger', 'arranger'],
  ['translator', 'translator'],
]

const APP_META = 'pianoTrainer'

const measuresByStaff = new WeakMap<XmlElement, readonly XmlElement[]>()

function measuresOf(staff: XmlElement): readonly XmlElement[] {
  const known = measuresByStaff.get(staff)
  if (known) return known
  const measures = childrenOf(staff, 'Measure').filter(
    (measure) => !childOf(measure, 'multiMeasureRest'),
  )
  measuresByStaff.set(staff, measures)
  return measures
}

function multiRestsOf(staff: XmlElement): ReadonlyMap<number, number> {
  const rests = new Map<number, number>()
  let bar = -1
  for (const measure of childrenOf(staff, 'Measure')) {
    const count = numberAt(measure, 'multiMeasureRest')
    if (count) rests.set(bar, count)
    else bar += 1
  }
  return rests
}

const staffGroup = (definition: XmlElement | undefined): string | undefined =>
  definition && childOf(definition, 'StaffType')?.attrs.group

const isOssiaStaff = (definition: XmlElement): boolean =>
  textAt(definition, 'cutaway') === '1' && textAt(definition, 'StaffType', 'small') === '1'

const isDrumStaff = (part: XmlElement, index: number): boolean =>
  textAt(part, 'Instrument', 'useDrumset') === '1' ||
  staffGroup(childrenOf(part, 'Staff')[index]) === 'percussion'

function openingClef(part: XmlElement, index: number): string {
  const instrument = childOf(part, 'Instrument')
  const own = instrument
    ? childrenOf(instrument, 'clef').find((clef) => Number(clef.attrs.staff ?? '1') === index + 1)
    : undefined
  const definition = childrenOf(part, 'Staff')[index]
  const byStaff = definition && textAt(definition, 'defaultClef')
  if (byStaff?.startsWith('TAB')) return byStaff
  if (staffGroup(definition) === 'tablature') return 'TAB'
  return (
    textOf(own) ||
    (instrument && textAt(instrument, 'concertClef')) ||
    byStaff ||
    (definition && textAt(definition, 'defaultConcertClef')) ||
    'G'
  )
}

const octaveOfClef = (name: string): number => CLEFS[name]?.[2] ?? 0

interface Doubled {
  readonly name: string
  readonly transposition: Transposition
}

interface InstrumentSwitch extends Doubled {
  readonly bar: number
  readonly element: XmlElement
}

function instrumentSwitches(part: XmlElement, staves: readonly XmlElement[]): InstrumentSwitch[] {
  const [staff = EMPTY] = staves
  return measuresOf(staff).flatMap((measure, bar) =>
    childrenOf(measure, 'voice')
      .flatMap((voice) => childrenOf(voice, 'InstrumentChange'))
      .flatMap((element) => {
        const instrument = childOf(element, 'Instrument')
        const name = instrument && instrumentName(instrument)
        return name
          ? [{ bar, element, name, transposition: transpositionOf(part, instrument) }]
          : []
      }),
  )
}

const instrumentName = (instrument: XmlElement): string | undefined =>
  plainText(childOf(instrument, 'longName')) || textAt(instrument, 'trackName')

function transpositionOf(
  part: XmlElement,
  instrument = childOf(part, 'Instrument') ?? EMPTY,
): Transposition {
  const steps = numberAt(instrument, 'transposeDiatonic') ?? 0
  const semitones = numberAt(instrument, 'transposeChromatic') ?? 0
  const setByClef = semitones % 12 === 0 && octaveOfClef(openingClef(part, 0)) !== 0
  return setByClef ? UNTRANSPOSED : { steps, semitones }
}

const sameTransposition = (one: Transposition, other: Transposition): boolean =>
  one.steps === other.steps && one.semitones === other.semitones

const concertTransposition = ({ steps, semitones }: Transposition): string =>
  transpositionXml(text('diatonic', steps) + text('chromatic', semitones), true)

function clefXml(name: string, number: number, hidden = false): string {
  const [sign, line, octave] = CLEFS[name] ?? CLEFS.G ?? ['G', 2, 0]
  return tag(
    'clef',
    { number, 'print-object': hidden ? 'no' : undefined },
    text('sign', sign),
    text('line', line),
    octave === 0 ? '' : text('clef-octave-change', octave),
  )
}

const hidesWhenEmpty = (definition: XmlElement): boolean =>
  ['1', '3', 'on', 'instrument'].includes(textAt(definition, 'hideWhenEmpty') ?? '')

const soundsIn = (staff: XmlElement, bar: number): boolean =>
  childrenOf(measuresOf(staff)[bar] ?? EMPTY, 'voice').some(
    (voice) => childOf(voice, 'Chord') !== undefined,
  )

interface ScoreReading {
  readonly concert: boolean
  readonly barRepeats: ReadonlyMap<number, number>
  readonly mordentsSwapped: boolean
}

function barRepeatXml(repeats: ReadonlyMap<number, number>, bar: number): string {
  const starts = repeats.get(bar)
  if (starts) return text('measure-repeat', starts, { type: 'start' })
  const ended = [...repeats].some(([from, length]) => from + length === bar)
  return ended ? tag('measure-repeat', { type: 'stop' }) : ''
}

function partXml(
  part: XmlElement,
  staves: readonly XmlElement[],
  id: string,
  { concert, barRepeats, mordentsSwapped }: ScoreReading,
): string {
  const count = staves.length
  const transposition = transpositionOf(part)
  const switches = instrumentSwitches(part, staves)
  const switchIds = new Map(
    switches.map(({ element }, place) => [element, instrumentId(id, place + 1)]),
  )
  let playing = transposition
  const bars = Math.max(0, ...staves.map((staff) => measuresOf(staff).length))
  const momentOf = momentsOf(staves, bars)
  const multiRests = multiRestsOf(staves[0] ?? EMPTY)
  const ossia = count === 1 && childrenOf(part, 'Staff').some(isOssiaStaff)
  const hiding = childrenOf(part, 'Staff').map((staff) => count > 2 && hidesWhenEmpty(staff))
  let time: Frac = frac(4, 4)
  let timeXml = plainTimeXml(4, 4)
  let breakBefore: 'new-page' | 'new-system' | undefined
  let number = 1
  const measures: string[] = []

  const endings = new Map<number, { start: string; numbers: string }>()
  const endingStops = new Map<number, { type: string; numbers: string }>()
  measuresOf(staves[0] ?? EMPTY).forEach((measure, bar) => {
    for (const holder of [measure, ...childrenOf(measure, 'voice')])
      for (const spanner of childrenOf(holder, 'Spanner')) {
        if (spanner.attrs.type !== 'Volta' || !childOf(spanner, 'next')) continue
        const numbers = textAt(spanner, 'Volta', 'endings') ?? '1'
        const label = markText(childAt(spanner, 'Volta', 'beginText')) || `${numbers}.`
        const span = numberAt(spanner, 'next', 'location', 'measures') ?? 1
        endings.set(bar, { start: label, numbers })
        endingStops.set(bar + Math.max(1, span) - 1, {
          type: textAt(spanner, 'Volta', 'endHookType') === '0' ? 'discontinue' : 'stop',
          numbers,
        })
      }
  })

  const ottavas = staves.map((staff) => ottavasOf(staff, momentOf))
  const hairpins = staves.map((staff) => linesOf(staff, 'HairPin', momentOf))
  const holds = new Map<number, Hold[]>()
  const figuresBefore = new Map<number, readonly FigureRow[]>()
  const lineEnds = new Map<number, string>()
  const thickLines = { count: 0 }
  const slurNumbers = new Map<string, number>()
  const slurNumberOf = (from: string, to: string): number => {
    const slur = `${from} ${to}`
    const number = slurNumbers.get(slur) ?? slurNumbers.size + 1
    slurNumbers.set(slur, number)
    return number
  }

  const lineTies = lineTieEnds(staves, momentOf)

  for (let bar = 0; bar < bars; bar += 1) {
    const attributes: string[] = []
    const music: string[] = []
    const barlines: string[] = []
    let key: number | undefined
    let mode: string | undefined
    let symbol: string | undefined
    let barLength: Frac | undefined
    const clefs: string[] = []
    const before = playing
    playing = switches.findLast((each) => each.bar === bar)?.transposition ?? playing
    const shownFifths = concert ? 0 : fifthsMoved(playing)
    staves.forEach((staff, staffIndex) => {
      const measure = measuresOf(staff)[bar]
      if (!measure) return
      const len = readFrac(measure.attrs.len)
      if (len) barLength = len
      if (staffIndex === 0) {
        const timeSign = signOf(staff, bar, 'TimeSig')
        if (timeSign) {
          const { beats, unit } = readTimeSig(timeSign)
          time = frac(beats, unit)
          timeXml = timeSigXml(timeSign)
          symbol = { '1': 'common', '2': 'cut' }[textAt(timeSign, 'subtype') ?? '']
          attributes.push('time')
        }
        const keySign = signOf(staff, bar, 'KeySig')
        if (keySign) {
          const open = textAt(keySign, 'custom') === '1' && !childOf(keySign, 'concertKey')
          key = open
            ? 0
            : (numberAt(keySign, 'concertKey') ??
              keyMoved(numberAt(keySign, 'accidental') ?? 0, shownFifths))
          mode = open ? 'none' : textAt(keySign, 'mode')
        }
      }
      if (staffIndex === 0) {
        const ending = endings.get(bar)
        if (ending)
          barlines.push(
            tag(
              'barline',
              { location: 'left' },
              tag('ending', { number: ending.numbers, type: 'start' }, escapeXml(ending.start)),
            ),
          )
        const endingStop = endingStops.get(bar)
        if (endingStop)
          barlines.push(
            tag(
              'barline',
              { location: 'right' },
              tag('ending', { number: endingStop.numbers, type: endingStop.type }),
            ),
          )
        music.push(...signsOf(measure))
        if (childOf(measure, 'startRepeat'))
          barlines.push(
            tag(
              'barline',
              { location: 'left' },
              text('bar-style', 'heavy-light'),
              tag('repeat', { direction: 'forward' }),
            ),
          )
        const style = childrenOf(measure, 'voice')
          .flatMap((voice) =>
            voice.children.filter(
              (child, place): child is XmlElement =>
                typeof child !== 'string' && child.name === 'BarLine' && !soundsAfter(voice, place),
            ),
          )
          .flatMap((element) => barStyleOf(element) ?? [])[0]
        const end = childOf(measure, 'endRepeat')
        if (style && !end)
          barlines.push(tag('barline', { location: 'right' }, text('bar-style', style)))
        if (end)
          barlines.push(
            tag(
              'barline',
              { location: 'right' },
              text('bar-style', 'light-heavy'),
              tag('repeat', { direction: 'backward', times: textOf(end) || undefined }),
            ),
          )
      }
    })
    const length = barLength ?? time

    let barFermata = false
    let voiceBefore = false
    const play = (events: readonly VoiceEvent[]) => {
      if (events.length === 0) return
      if (voiceBefore) music.push(tag('backup', {}, text('duration', divisionsOf(length))))
      voiceBefore = true
      let at = ZERO
      for (const event of events) {
        if (less(at, event.at))
          music.push(tag('forward', {}, text('duration', divisionsOf(sub(event.at, at)))))
        else if (less(event.at, at))
          music.push(tag('backup', {}, text('duration', divisionsOf(sub(at, event.at)))))
        music.push(event.xml)
        at = add(event.at, event.length)
      }

      if (less(at, length))
        music.push(tag('forward', {}, text('duration', divisionsOf(sub(length, at)))))
      else if (less(length, at))
        music.push(tag('backup', {}, text('duration', divisionsOf(sub(at, length)))))
    }
    staves.forEach((staff, staffIndex) => {
      const measure = measuresOf(staff)[bar]
      if (!measure) return
      play(
        hairpinsIn(
          hairpins[staffIndex] ?? [],
          sumOf(hairpins.slice(0, staffIndex).map((each) => each.length)) + 1,
          staffIndex + 1,
          momentOf(bar, ZERO),
          bar === bars - 1 ? momentOf(bar + 1, frac(1)) : momentOf(bar + 1, ZERO),
        ),
      )
      childrenOf(measure, 'voice').forEach((voice, voiceIndex) => {
        play(
          voiceEvents(voice, {
            staff: staffIndex + 1,
            number: voiceNumber(staffIndex + 1, voiceIndex),
            drums: isDrumStaff(part, staffIndex),
            bar,
            clefs,
            ottavas: ottavas[staffIndex] ?? [],
            momentOf,
            holds,
            figuresBefore,
            lineEnds,
            thickLines,
            slurNumberOf,
            lineTies,
            shownFifths,
            switchIds,
            mordentsSwapped,
            onBarFermata: (shape) => {
              if (barFermata) return
              barFermata = true
              barlines.push(tag('barline', { location: 'right' }, fermataXml(shape)))
            },
          }),
        )
      })
    })
    const turned = staves
      .flatMap((staff, index) => {
        if (!hiding[index]) return []
        const shown = soundsIn(staff, bar)
        return bar > 0 && shown === soundsIn(staff, bar - 1)
          ? []
          : [tag('staff-details', { number: index + 1, 'print-object': shown ? 'yes' : 'no' })]
      })
      .join('')
    const multiRest = multiRests.get(bar)
    const barStyle = [
      barRepeatXml(barRepeats, bar),
      multiRest ? text('multiple-rest', multiRest) : '',
    ]
      .filter(Boolean)
      .map((style) => tag('measure-style', {}, style))
      .join('')
    const opening =
      bar === 0
        ? [
            text('divisions', DIVISIONS),
            tag('key', {}, text('fifths', key ?? 0), mode ? text('mode', mode) : ''),
            tag('time', { symbol }, timeXml),
            count > 1 ? text('staves', count) : '',
            ...staves.map((_, index) => openingClefXml(index)),
            ossia ? tag('staff-details', {}, text('staff-type', 'ossia')) : '',
            turned,
            playing.semitones === 0 ? '' : concertTransposition(playing),
            barStyle,
          ].join('')
        : [
            key === undefined
              ? ''
              : tag('key', {}, text('fifths', key), mode ? text('mode', mode) : ''),
            attributes.includes('time') ? tag('time', { symbol }, timeXml) : '',
            ...clefs,
            turned,
            sameTransposition(before, playing) ? '' : concertTransposition(playing),
            barStyle,
          ].join('')
    const print = breakBefore ? tag('print', { [breakBefore]: 'yes' }) : ''
    const breaks = staves
      .flatMap((staff) => measuresOf(staff)[bar] ?? [])
      .flatMap((measure) => [measure, ...childrenOf(measure, 'voice')])
      .flatMap((holder) => childrenOf(holder, 'LayoutBreak'))
      .map((element) => textAt(element, 'subtype'))
    breakBefore = breaks.includes('page')
      ? 'new-page'
      : breaks.includes('line') || breaks.includes(SECTION)
        ? 'new-system'
        : undefined
    const short = bar === 0 && less(length, time)
    const first = measuresOf(staves[0] ?? EMPTY)[bar] ?? EMPTY
    const irregular = textAt(first, 'irregular') === '1'
    number += numberAt(first, 'noOffset') ?? 0
    measures.push(
      tag(
        'measure',
        { number, implicit: short || irregular ? 'yes' : undefined },
        print,
        barlines.filter((line) => line.includes('"left"')).join(''),
        opening ? tag('attributes', {}, opening) : '',
        ...music,
        barlines.filter((line) => line.includes('"right"')).join(''),
      ),
    )
    if (!irregular) number += 1
    if (countsAgainAfter(first)) number = 1
  }
  return tag('part', { id }, ...measures)

  function openingClefXml(index: number) {
    const first = measuresOf(staves[index] ?? EMPTY)[0]
    const set = first
      ? beforeNotes(childrenOf(first, 'voice')[0] ?? EMPTY).find((child) => child.name === 'Clef')
      : undefined
    const name =
      (set && (textAt(set, 'concertClefType') || textAt(set, 'subtype'))) ||
      openingClef(part, index)
    return clefXml(name, index + 1, set && isHidden(set))
  }
}

const SECTION = 'section'

const countsAgainAfter = (measure: XmlElement): boolean =>
  childrenOf(measure, 'LayoutBreak').some(
    (each) => textAt(each, 'subtype') === SECTION && textAt(each, 'startWithMeasureOne') !== '0',
  )

function signsOf(measure: XmlElement): string[] {
  const holders = [measure, ...childrenOf(measure, 'voice')]
  const direction = (type: string, sound: Record<string, string>) =>
    tag('direction', { placement: 'above' }, tag('direction-type', {}, type), tag('sound', sound))
  const out: string[] = []
  for (const marker of holders.flatMap((holder) => childrenOf(holder, 'Marker'))) {
    const label = textAt(marker, 'label') ?? ''
    if (label === 'segno' || label === 'varsegno')
      out.push(direction('<segno/>', { segno: 'segno' }))
    else if (label === 'codab' || label === 'varcoda' || label === 'codetta')
      out.push(direction('<coda/>', { coda: 'coda' }))
    else if (label === 'coda' || label === 'tocoda')
      out.push(direction(tag('words', {}, 'To Coda'), { tocoda: 'coda' }))
    else if (label === 'fine') out.push(direction(tag('words', {}, 'Fine'), { fine: 'yes' }))
  }
  for (const jump of holders.flatMap((holder) => childrenOf(holder, 'Jump'))) {
    const to = textAt(jump, 'jumpTo') ?? 'start'
    const until = textAt(jump, 'playUntil') ?? 'end'
    const words =
      Object.entries(JUMP_TARGETS).find(
        ([, [jumpTo, playUntil]]) => jumpTo === to && playUntil === until,
      )?.[0] ?? markText(childOf(jump, 'text'))
    out.push(
      direction(
        tag('words', {}, escapeXml(words)),
        to === 'start' ? { dacapo: 'yes' } : { dalsegno: 'segno' },
      ),
    )
  }
  return out
}

const soundsAfter = (voice: XmlElement, place: number): boolean =>
  voice.children.slice(place + 1).some((child) => typeof child !== 'string' && isNote(child))

function beforeNotes(voice: XmlElement): readonly XmlElement[] {
  const inside = elementsOf(voice)
  const first = inside.findIndex(isNote)
  return first < 0 ? inside : inside.slice(0, first)
}

const readTimeSig = (sign: XmlElement) => ({
  beats: numberAt(sign, 'sigN') ?? 4,
  unit: numberAt(sign, 'sigD') ?? 4,
})

const plainTimeXml = (beats: number | string, unit: number) =>
  text('beats', beats) + text('beat-type', unit)

const sumOf = (parts: readonly number[]) => parts.reduce((sum, part) => sum + part, 0)

function timeSigXml(sign: XmlElement): string {
  const { beats, unit } = readTimeSig(sign)
  const printed = (textAt(sign, 'textN') ?? '').split('+').map(Number)
  if (printed.length > 1 && sumOf(printed) === beats) return plainTimeXml(printed.join('+'), unit)
  const length = BEAM_STEPS / unit
  const starts = childrenOf(childOf(sign, 'Groups') ?? EMPTY, 'Node')
    .filter(({ attrs }) => (Number(attrs.action) & 0xf) === 1)
    .map(({ attrs }) => Number(attrs.pos) / length)
  const groups = [...starts, beats].map((to, at) => to - (starts[at - 1] ?? 0))
  const uneven = groups.some((group) => group !== groups[0])
  return unit >= 8 && uneven && groups.every((group) => Number.isInteger(group) && group > 0)
    ? groups.map((group) => plainTimeXml(group, unit)).join('')
    : plainTimeXml(beats, unit)
}

const BEAM_STEPS = 32
const NEW_BEAM = 0x111
const NEW_16TH_BEAM = 0x110
const NEW_32ND_BEAM = 0x200

function beamGroupsMscx(groups: readonly number[], unit: number): string {
  const length = BEAM_STEPS / unit
  const starts = groups.slice(1).map((_, at) => length * sumOf(groups.slice(0, at + 1)))
  const eighths = Array.from(
    { length: Math.ceil((length * sumOf(groups)) / 4) - 1 },
    (_, at) => 4 * (at + 1),
  )
  return tag(
    'Groups',
    {},
    ...[...new Set([...starts, ...eighths])]
      .toSorted((a, b) => a - b)
      .map((pos) =>
        tag('Node', {
          pos,
          action: starts.includes(pos)
            ? NEW_BEAM
            : unit <= 4 && pos % 8 === 0
              ? NEW_16TH_BEAM
              : NEW_32ND_BEAM,
        }),
      ),
  )
}

function signOf(staff: XmlElement, bar: number, name: 'TimeSig' | 'KeySig') {
  const measures = measuresOf(staff)
  const found = (measure: XmlElement | undefined, afterNotes: boolean) =>
    childrenOf(measure ?? EMPTY, 'voice')
      .flatMap((voice) => {
        const before = beforeNotes(voice)
        return (
          afterNotes ? childrenOf(voice, name).filter((child) => !before.includes(child)) : before
        ).filter((child) => child.name === name && textAt(child, 'isCourtesy') !== '1')
      })
      .at(-1)
  return found(measures[bar], false) ?? found(measures[bar - 1], true)
}

interface OctaveShift {
  readonly from: Frac
  readonly to: Frac
  readonly shift: number
}

type MomentOf = (bar: number, at: Frac) => Frac

function momentsOf(staves: readonly XmlElement[], bars: number): MomentOf {
  const starts = [ZERO]
  let time = frac(1)
  for (let bar = 0; bar < bars; bar += 1) {
    const measures = staves.flatMap((staff) => measuresOf(staff)[bar] ?? [])
    const sign = signOf(staves[0] ?? EMPTY, bar, 'TimeSig')
    if (sign) {
      const { beats, unit } = readTimeSig(sign)
      time = frac(beats, unit)
    }
    const own = measures.flatMap((measure) => readFrac(measure.attrs.len) ?? []).at(-1)
    starts.push(add(starts[bar] ?? ZERO, own ?? time))
  }
  return (bar, at) => add(starts[Math.min(Math.max(bar, 0), bars)] ?? ZERO, at)
}

interface SpannedLine {
  readonly from: Frac
  readonly to: Frac
  readonly voice: number
  readonly line: XmlElement
}

const distance = (one: Frac, other: Frac): Frac =>
  less(one, other) ? sub(other, one) : sub(one, other)

function linesOf(staff: XmlElement, type: string, momentOf: MomentOf): readonly SpannedLine[] {
  const spanners = measuresOf(staff).flatMap((measure, bar) =>
    childrenOf(measure, 'voice').flatMap((voice, index) =>
      timedIn(voice).flatMap(({ element, at }) =>
        element.name === 'Spanner' && element.attrs.type === type
          ? [{ element, bar, at, voice: index }]
          : [],
      ),
    ),
  )
  const ends = spanners.flatMap(({ element, bar, at }) =>
    childOf(element, 'prev') ? [momentOf(bar, at)] : [],
  )
  const lines = spanners.flatMap(({ element, bar, at, voice }): SpannedLine[] => {
    const line = childOf(element, type)
    const move = childAt(element, 'next', 'location')
    if (!line || !move) return []
    const to = momentOf(
      bar + (numberAt(move, 'measures') ?? 0),
      add(at, readFrac(textAt(move, 'fractions')) ?? ZERO),
    )
    return [{ from: momentOf(bar, at), to, voice, line }]
  })
  const pairs = lines
    .flatMap((line) =>
      ends.flatMap((to, end) =>
        less(line.from, to) ? [{ line, to, end, apart: distance(to, line.to) }] : [],
      ),
    )
    .toSorted((a, b) => (less(a.apart, b.apart) ? -1 : less(b.apart, a.apart) ? 1 : 0))
  const ended = new Map<SpannedLine, Frac>()
  const taken = new Set<number>()
  for (const { line, to, end } of pairs) {
    if (ended.has(line) || taken.has(end)) continue
    ended.set(line, to)
    taken.add(end)
  }
  return lines.map((line) => ({ ...line, to: ended.get(line) ?? line.to }))
}

const ottavasOf = (staff: XmlElement, momentOf: MomentOf): readonly OctaveShift[] =>
  linesOf(staff, 'Ottava', momentOf).map(({ from, to, line }) => ({
    from,
    to,
    shift: OTTAVAS[textAt(line, 'subtype') ?? '8va'] ?? 12,
  }))

interface VoicePlace {
  readonly staff: number
  readonly number: number
}

const directionXml = (
  { staff, number }: VoicePlace,
  placement: 'above' | 'below',
  types: readonly string[],
  sound = '',
  system?: 'only-top',
): string =>
  tag(
    'direction',
    { placement, system },
    ...types.map((type) => tag('direction-type', {}, type)),
    text('voice', number),
    text('staff', staff),
    sound,
  )

const wordLineXml = (
  place: VoicePlace,
  placement: 'above' | 'below',
  words: string,
  number?: number,
): string =>
  directionXml(place, placement, [
    tag('words', { 'font-style': 'italic' }, escapeXml(words)),
    tag('dashes', { type: 'start', number }),
  ])

function hairpinsIn(
  hairpins: readonly SpannedLine[],
  firstNumber: number,
  staff: number,
  start: Frac,
  end: Frac,
): readonly VoiceEvent[] {
  const edges = hairpins.flatMap(({ from, to, voice, line }, index) => {
    if (!less(from, to)) return []
    const number = firstNumber + index
    const place = { staff, number: voiceNumber(staff, voice) }
    const subtype = textAt(line, 'subtype') ?? '0'
    const words = HAIRPIN_WORDS[subtype]
    const fades = subtype === '1'
    const niente = textAt(line, 'hairpinCircledTip') === '1' ? 'yes' : undefined
    const opens = words
      ? wordLineXml(place, 'below', markText(childOf(line, 'beginText')) || words, number)
      : directionXml(place, 'below', [
          tag('wedge', {
            type: fades ? 'diminuendo' : 'crescendo',
            number,
            niente: fades ? undefined : niente,
            ...colouredAway(line),
          }),
        ])
    const closes = directionXml(place, 'below', [
      tag(words ? 'dashes' : 'wedge', {
        type: 'stop',
        number,
        niente: fades ? niente : undefined,
      }),
    ])
    return [
      ...(less(start, to) && !less(end, to) ? [{ moment: to, xml: closes, opening: false }] : []),
      ...(!less(from, start) && less(from, end)
        ? [{ moment: from, xml: opens, opening: true }]
        : []),
    ]
  })
  return edges
    .toSorted((a, b) =>
      same(a.moment, b.moment)
        ? Number(a.opening) - Number(b.opening)
        : less(a.moment, b.moment)
          ? -1
          : 1,
    )
    .map(({ moment, xml }) => ({ at: sub(moment, start), xml, length: ZERO }))
}

const voiceNumber = (staff: number, voice: number): number => (staff - 1) * VOICES + voice + 1

interface RepeatedBars {
  readonly staff: XmlElement
  readonly repeats: ReadonlyMap<number, number>
}

const REPEAT_SIGNS: ReadonlySet<string> = new Set(['MeasureRepeat', 'RepeatMeasure'])
const IN_TIME: ReadonlySet<string> = new Set([
  'Chord',
  'Rest',
  'Tuplet',
  'endTuplet',
  'location',
  'Breath',
])

const repeatIn = (measure: XmlElement | undefined): XmlElement | undefined =>
  childrenOf(measure ?? EMPTY, 'voice')
    .flatMap(elementsOf)
    .find(({ name }) => REPEAT_SIGNS.has(name))

function musicOf(voice: XmlElement): readonly XmlElement[] {
  const timed = timedIn(voice)
  const last = timed.at(-1)
  const end = last ? add(last.at, last.length) : ZERO
  return timed.flatMap(({ element, at }) => {
    if (!IN_TIME.has(element.name)) return []
    const isInside = (spanner: XmlElement) => {
      const location = childAt(spanner, 'next', 'location') ?? childAt(spanner, 'prev', 'location')
      const there = add(at, readFrac(textAt(location ?? EMPTY, 'fractions')) ?? ZERO)
      const elsewhere = numberAt(location ?? EMPTY, 'measures') ?? 0
      return elsewhere === 0 && !less(there, ZERO) && less(there, end)
    }
    const kept = (holder: XmlElement): XmlElement => ({
      ...holder,
      children: holder.children.flatMap((child): XmlElement['children'] => {
        if (typeof child === 'string') return [child]
        if (child.name === 'Lyrics' || (child.name === 'Spanner' && !isInside(child))) return []
        return [child.name === 'Note' ? kept(child) : child]
      }),
    })
    return [element.name === 'Chord' ? kept(element) : element]
  })
}

function barRepeated(measure: XmlElement, source: XmlElement): XmlElement {
  const sources = childrenOf(source, 'voice')
  const own = childrenOf(measure, 'voice')
  const voices = sources.map((voice, index): XmlElement => {
    const beside = elementsOf(own[index] ?? EMPTY)
    const sign = beside.findIndex((each) => REPEAT_SIGNS.has(each.name) || isNote(each))
    const before = sign < 0 ? beside : beside.slice(0, sign)
    const after = sign < 0 ? [] : beside.slice(sign + 1).filter((each) => !IN_TIME.has(each.name))
    return { name: 'voice', attrs: {}, children: [...before, ...musicOf(voice), ...after] }
  })
  return {
    ...measure,
    children: [...elementsOf(measure).filter(({ name }) => name !== 'voice'), ...voices],
  }
}

function withBarsRepeated(staff: XmlElement): RepeatedBars {
  const measures = measuresOf(staff)
  const repeats = new Map<number, number>()
  const played: XmlElement[] = []
  measures.forEach((measure, bar) => {
    const sign = repeatIn(measure)
    const counted = numberAt(measure, 'measureRepeatCount') ?? (sign ? 1 : 0)
    const first = bar - counted + 1
    const length =
      counted === 0
        ? 0
        : (measures
            .slice(first)
            .flatMap((each) => repeatIn(each) ?? [])
            .map((each) => numberAt(each, 'subtype') ?? 1)[0] ?? 0)
    const source = played[bar - length]
    if (length === 0 || !source) {
      played.push(measure)
      return
    }
    if (bar === first) repeats.set(bar, length)
    played.push(barRepeated(measure, source))
  })
  const playedFor = new Map(measures.map((measure, bar) => [measure, played[bar] ?? measure]))
  return {
    staff: {
      ...staff,
      children: staff.children.map((child) =>
        typeof child === 'string' ? child : (playedFor.get(child) ?? child),
      ),
    },
    repeats,
  }
}

const repeatedInAll = (staves: readonly RepeatedBars[]): ReadonlyMap<number, number> =>
  new Map(
    [...(staves[0]?.repeats ?? [])].filter(([bar, length]) =>
      staves.every(({ repeats }) => repeats.get(bar) === length),
    ),
  )

const GRACE_AFTER = ['grace8after', 'grace16after', 'grace32after']
const GRACE = ['acciaccatura', 'appoggiatura', 'grace4', 'grace16', 'grace32', ...GRACE_AFTER]

const momentKey = (voice: number, moment: Frac, grace?: number) =>
  `${voice} ${fracText(moment)}${grace === undefined ? '' : ` grace ${grace}`}`

function farEndKey(
  end: XmlElement,
  {
    number,
    bar,
    at,
    momentOf,
  }: {
    readonly number: number
    readonly bar: number
    readonly at: Frac
    readonly momentOf: MomentOf
  },
): string {
  const to = childOf(end, 'location') ?? end
  const moved = readFrac(textAt(to, 'fractions'))
  return momentKey(
    number + (numberAt(to, 'voices') ?? 0) + VOICES * (numberAt(to, 'staves') ?? 0),
    momentOf(bar + (numberAt(to, 'measures') ?? 0), moved ? add(at, moved) : at),
    numberAt(to, 'grace'),
  )
}

const tieEndKey = (end: string, note: XmlElement): string => `${end} ${textAt(note, 'pitch')}`

const lineTieEnds = (staves: readonly XmlElement[], momentOf: MomentOf): ReadonlySet<string> =>
  new Set(
    staves.flatMap((staff, staffIndex) =>
      measuresOf(staff).flatMap((measure, bar) =>
        childrenOf(measure, 'voice').flatMap((voice, voiceIndex) =>
          timedIn(voice).flatMap(({ element, at }) =>
            childrenOf(element, 'Note').flatMap((note) =>
              childrenOf(note, 'Spanner').flatMap((spanner) => {
                const next = isLineTie(spanner) ? childOf(spanner, 'next') : undefined
                const number = voiceNumber(staffIndex + 1, voiceIndex)
                return next ? [tieEndKey(farEndKey(next, { number, bar, at, momentOf }), note)] : []
              }),
            ),
          ),
        ),
      ),
    ),
  )

function voiceEvents(
  voice: XmlElement,
  where: {
    readonly staff: number
    readonly number: number
    readonly drums: boolean
    readonly bar: number
    readonly clefs: string[]
    readonly ottavas: readonly OctaveShift[]
    readonly momentOf: MomentOf
    readonly holds: Map<number, Hold[]>
    readonly figuresBefore: Map<number, readonly FigureRow[]>
    readonly lineEnds: Map<number, string>
    readonly thickLines: { count: number }
    readonly slurNumberOf: (from: string, to: string) => number
    readonly lineTies: ReadonlySet<string>
    readonly shownFifths: number
    readonly switchIds: ReadonlyMap<XmlElement, string>
    readonly mordentsSwapped: boolean
    readonly onBarFermata: (shape: string) => void
  },
): VoiceEvent[] {
  const {
    staff,
    number,
    drums,
    bar,
    clefs,
    ottavas,
    momentOf,
    holds,
    figuresBefore,
    lineEnds,
    thickLines,
    slurNumberOf,
    lineTies,
    shownFifths,
    switchIds,
    mordentsSwapped,
    onBarFermata,
  } = where
  const held = () => holds.get(number) ?? []
  const sungOn = (verses: ReadonlySet<number>, struck: boolean) => {
    const holding = held().filter((hold) => !verses.has(hold.verse))
    holds.set(
      number,
      held().filter((hold) => !same(hold.left, ZERO)),
    )
    return holding
      .flatMap((hold) => {
        const type = same(hold.left, ZERO) ? 'stop' : struck ? 'continue' : undefined
        return type ? [tag('lyric', { number: hold.verse }, tag('extend', { type }))] : []
      })
      .join('')
  }
  const pass = (length: Frac) =>
    holds.set(
      number,
      held()
        .map((hold) => ({ ...hold, left: sub(hold.left, length) }))
        .filter((hold) => !less(hold.left, ZERO)),
    )
  const opening = bar === 0

  const shiftAt = (at: Frac) => {
    const moment = momentOf(bar, at)
    return ottavas.find(({ from, to }) => !less(moment, from) && less(moment, to))?.shift ?? 0
  }
  let twoNoteTremolo: string | undefined
  let tupletStart = ''
  const events: VoiceEvent[] = []
  let at = ZERO
  let gracesBefore = 0
  const farEnd = (end: XmlElement) => farEndKey(end, { number, bar, at, momentOf })
  const slurTags = (chord: XmlElement, type: 'start' | 'stop', grace?: number) =>
    childrenOf(chord, 'Spanner').flatMap((spanner) => {
      const end = childOf(spanner, type === 'start' ? 'next' : 'prev')
      if (spanner.attrs.type !== 'Slur' || !end) return []
      const here = momentKey(number, momentOf(bar, at), grace)
      const far = farEnd(end)
      const slurNumber = type === 'start' ? slurNumberOf(here, far) : slurNumberOf(far, here)
      const slur = childOf(spanner, 'Slur')
      const { side, dashed } = curveLookOf(slur)
      return [
        tag('slur', {
          type,
          number: slurNumber,
          placement: side,
          'line-type': dashed ? 'dashed' : undefined,
          ...(slur ? colouredAway(slur) : {}),
        }),
      ]
    })
  let gracesAfter = ''
  let trilled = false
  let fermata: string | undefined
  const marks: string[] = []
  const figured: { at: Frac; rows: readonly FigureRow[] }[] = []
  const placeMarks = () => {
    if (marks.length === 0) return
    events.push({ at, xml: marks.join(''), length: ZERO })
    marks.length = 0
  }
  const place = { staff, number }
  const directionOf = (
    placement: 'above' | 'below',
    types: readonly string[],
    sound?: string,
    system?: 'only-top',
  ) => directionXml(place, placement, types, sound, system)
  const direction = (placement: 'above' | 'below', type: string) => directionOf(placement, [type])
  const unreadXml = (name: string) => direction('above', text('other-direction', name))
  for (const { element, at: here, length, tuplets, endsTuplet } of timedIn(voice)) {
    at = here
    switch (element.name) {
      case 'location':
        placeMarks()
        break
      case 'Tuplet':
        if (tuplets.length > 1) break
        tupletStart = tag('tuplet', {
          type: 'start',
          'show-number': SHOWN_NUMBERS[numberAt(element, 'numberType') ?? 0],
          bracket: textAt(element, 'bracketType') === '2' ? 'no' : undefined,
          placement: TUPLET_SIDES[(numberAt(element, 'direction') ?? 0) - 1],
        })
        break
      case 'Clef':
        if (!(opening && at.n === 0) && textAt(element, 'isHeader') !== '1') {
          const xml = clefXml(
            textAt(element, 'concertClefType') ?? textAt(element, 'subtype') ?? 'G',
            staff,
            isHidden(element),
          )
          if (at.n === 0) clefs.push(xml)
          else events.push({ at, xml: tag('attributes', {}, xml), length: ZERO })
        }
        break
      case 'Fermata':
        fermata = nameOf(FERMATAS, sideless(textAt(element, 'subtype') ?? '')) ?? 'normal'
        break
      case 'BarLine':
        if (soundsAfter(voice, voice.children.indexOf(element))) {
          const style = barStyleOf(element)
          if (style) marks.push(tag('barline', { location: 'middle' }, text('bar-style', style)))
          break
        }
        if (fermata) onBarFermata(fermata)
        fermata = undefined
        break
      case 'Spanner':
        if (startsTrill(element)) trilled = true
        if (UNREAD_LINES.has(element.attrs.type ?? '') && childOf(element, 'next'))
          marks.push(unreadXml(element.attrs.type ?? ''))
        if (element.attrs.type === 'Ottava') {
          const shift = OTTAVAS[textAt(element, 'Ottava', 'subtype') ?? ''] ?? 0
          if (childOf(element, 'next') && shift !== 0)
            marks.push(
              direction(
                shift > 0 ? 'above' : 'below',
                tag('octave-shift', {
                  type: shift > 0 ? 'down' : 'up',
                  size: ottavaSize(shift),
                }),
              ),
            )
          else if (childOf(element, 'prev'))
            marks.push(direction('above', tag('octave-shift', { type: 'stop', size: 8 })))
        }

        if (element.attrs.type === 'Pedal') {
          if (childOf(element, 'prev'))
            marks.push(direction('below', tag('pedal', { type: 'stop', line: 'yes' })))
          else if (childOf(element, 'next')) {
            const stop = tag('pedal', { type: 'stop', line: 'yes' })
            const last = marks.findIndex((mark) => mark.includes(stop))
            if (last >= 0)
              marks.splice(
                last,
                1,
                direction('below', tag('pedal', { type: 'change', line: 'yes' })),
              )
            else marks.push(direction('below', tag('pedal', { type: 'start', line: 'yes' })))
          }
        }
        if (WORD_LINES.has(element.attrs.type ?? '')) {
          const line = childOf(element, element.attrs.type ?? '')
          const words =
            markText(line && childOf(line, 'beginText')) ||
            (line && textAt(line, 'tempoChangeType'))
          const hookAt = (end: 'beginHookType' | 'endHookType') =>
            line && (numberAt(line, end) ?? 0) > 0 ? 'down' : 'none'
          const atEnd = markText(line && childOf(line, 'endText'))
          const said = words || atEnd
          if (said && element.attrs.type !== 'TextLine')
            marks.push(wordLineXml(place, 'above', said))
          else if (childOf(element, 'next')) {
            lineEnds.set(staff, hookAt('endHookType'))
            marks.push(
              directionOf('above', [
                ...(said
                  ? [
                      tag(
                        'words',
                        { 'font-style': 'italic', halign: words ? undefined : 'right' },
                        escapeXml(said),
                      ),
                      tag('dashes', { type: 'start' }),
                    ]
                  : []),
                tag('bracket', {
                  type: 'start',
                  'line-end': hookAt('beginHookType'),
                  'line-type': lineStyleOf(line),
                  id:
                    (line && numberAt(line, 'lineWidth')) === THICK_LINE
                      ? `line-thick-${(thickLines.count += 1)}`
                      : undefined,
                }),
              ]),
            )
          } else if (childOf(element, 'prev'))
            marks.push(
              direction('above', tag('dashes', { type: 'stop' })),
              direction(
                'above',
                tag('bracket', { type: 'stop', 'line-end': lineEnds.get(staff) ?? 'none' }),
              ),
            )
        }
        break
      case 'Dynamic': {
        const types = dynamicTypes(element)
        if (types.length > 0) marks.push(directionOf('below', types))
        break
      }
      case 'StaffText':
      case 'SystemText':
      case 'PlayTechAnnotation':
      case 'InstrumentChange':
      case 'Expression': {
        const switched = switchIds.get(element)
        if (!markText(childOf(element, 'text')) && switched === undefined) break
        const expression = element.name === 'Expression'
        const placement = textAt(element, 'placement') ?? (expression ? 'below' : 'above')
        marks.push(
          directionOf(
            placement === 'below' ? 'below' : 'above',
            [
              styledPieces(element, expression)
                .map(({ text: piece, bold, italic }) =>
                  tag(
                    'words',
                    {
                      enclosure: textAt(element, 'frameType') === '1' ? 'rectangle' : undefined,
                      'font-weight': bold ? 'bold' : undefined,
                      'font-style': italic ? 'italic' : undefined,
                      ...colouredAway(element),
                    },
                    escapeXml(piece),
                  ),
                )
                .join(''),
            ],
            switched === undefined
              ? ''
              : tag('sound', {}, tag('instrument-change', { id: switched })),
            element.name === 'SystemText' ? 'only-top' : undefined,
          ),
        )
        break
      }
      case 'RehearsalMark': {
        const words = markText(childOf(element, 'text'))
        if (words) marks.push(direction('above', tag('rehearsal', {}, escapeXml(words))))
        break
      }
      case 'Tempo': {
        const perSecond = numberAt(element, 'tempo')
        const shown = childOf(element, 'text')
        const symbols = symbolsIn(shown)
        const unit = symbols.flatMap(beatUnitsOf)[0] ?? 'quarter'
        const dot = symbols.includes(BEAT_DOT)
        const { words: said, marked, bracketed } = tempoSaid(shown)
        const [, about, speed] = PRINTED_SPEED.exec(markText(shown)) ?? []
        const equal = speed ? [] : symbols.flatMap(beatUnitsOf)
        if (equal.length > 1) {
          if (said) marks.push(direction('above', tag('words', {}, escapeXml(said))))
          marks.push(
            direction(
              'above',
              tag('metronome', printed(element), symbols.map(beatSymbolXml).join('')),
            ),
          )
        } else if (perSecond)
          marks.push(
            directionOf(
              'above',
              [
                said
                  ? tag(
                      'words',
                      { 'font-weight': 'bold', ...colouredAway(element) },
                      escapeXml(said),
                    )
                  : '',
                marked && about ? tag('words', {}, 'c.') : '',
                marked || !said
                  ? tag(
                      'metronome',
                      marked
                        ? { ...printed(element), ...(bracketed ? { parentheses: 'yes' } : {}) }
                        : { 'print-object': 'no' },
                      text('beat-unit', unit),
                      dot ? '<beat-unit-dot/>' : '',
                      text('per-minute', speed ?? Math.round(perSecond * 60)),
                    )
                  : '',
              ].filter(Boolean),
              tag('sound', { tempo: hundredths(perSecond * 60) }),
            ),
          )
        break
      }
      case 'Harmony': {
        const xml = harmonyOfMscx(element, shownFifths)
        if (xml) marks.push(xml)
        break
      }
      case 'FretDiagram':
        marks.push(
          ...childrenOf(element, 'Harmony').flatMap(
            (harmony) => harmonyOfMscx(harmony, shownFifths) ?? [],
          ),
          unreadXml(element.name),
        )
        break
      case 'FiguredBass': {
        const rows = readFiguredBassMscx(element, figuresBefore.get(number) ?? [])
        figuresBefore.set(number, rows)
        figured.push({ at, rows })
        break
      }
      case 'Chord':
      case 'Rest': {
        const shownOn = staff + (numberAt(element, 'staffMove') ?? 0)
        if (isGrace(element)) {
          const isAfter = GRACE_AFTER.some((kind) => childOf(element, kind))
          if (!isAfter) placeMarks()
          const slash = childOf(element, 'acciaccatura') !== undefined
          const slurs = [
            ...slurTags(element, 'stop', gracesBefore),
            ...slurTags(element, 'start', gracesBefore),
          ].join('')
          gracesBefore += 1
          const xml = childrenOf(element, 'Note')
            .map((note, index) => {
              const pitch = numberAt(note, 'pitch') ?? 60
              const { letter, alter } = spelledOf(numberAt(note, 'tpc') ?? 14)
              const octave =
                Math.round((pitch + shiftAt(at) - alter - (STEPS[letter] ?? 0)) / 12) - 1
              const ties = tiesOf(note)
              const notations = [
                ties.start ? tiedStartXml(ties) : '',
                index === 0 ? slurs + articulationsXml(symbolsOn(element)) : '',
                fingeringsXml(note),
              ].join('')
              return tag(
                'note',
                {},
                tag('grace', slash ? { slash: 'yes' } : {}),
                index > 0 ? '<chord/>' : '',
                heardXml({ letter, alter, octave }, drums),
                ties.start ? tag('tie', { type: 'start' }) : '',
                text('voice', number),
                text('type', 'eighth'),
                text('staff', shownOn),
                notations ? tag('notations', {}, notations) : '',
              )
            })
            .join('')
          if (isAfter) gracesAfter += xml
          else events.push({ at, xml, length: ZERO })
          break
        }
        gracesBefore = 0
        placeMarks()
        const measureRest = textAt(element, 'durationType') === 'measure'
        const { type, dots } = valueOf(writtenLength(element)) ?? {
          type: textAt(element, 'durationType') ?? 'quarter',
          dots: numberAt(element, 'dots') ?? 0,
        }
        const tuplet = tuplets.at(-1)
        const nested = tuplets.length > 1
        const ratio = ratioOf(tuplets)
        const tupletMarks = tupletStart + (endsTuplet ? tag('tuplet', { type: 'stop' }) : '')
        const timeModification = tuplet
          ? tag(
              'time-modification',
              {},
              text('actual-notes', nested ? ratio.d : tuplet.actual),
              text('normal-notes', nested ? ratio.n : tuplet.normal),
              tuplet.base ? text('normal-type', tuplet.base) : '',
              '<normal-dot/>'.repeat(tuplet.baseDots),
            )
          : ''
        const small = textAt(element, 'small') === '1'
        const beam = BEAM_OF_MODE.get(textAt(element, 'BeamMode') ?? '')
        const tailWith = (accidental: string, look = '') =>
          [
            text('voice', number),
            measureRest ? '' : text('type', type, small ? { size: 'cue' } : {}),
            ...Array.from({ length: measureRest ? 0 : dots }, () => '<dot/>'),
            accidental,
            timeModification,
            look,
            text('staff', shownOn),
            beam ? text('beam', beam, { number: 1 }) : '',
          ].join('')
        if (element.name === 'Rest') {
          holds.delete(number)
          const slurs = [...slurTags(element, 'stop'), ...slurTags(element, 'start')].join('')
          events.push({
            at,
            length,
            xml: tag(
              'note',
              printed(element),
              tag('rest', { measure: measureRest ? 'yes' : undefined }),
              text('duration', divisionsOf(length)),
              tailWith(''),
              slurs || tupletMarks || fermata
                ? tag('notations', {}, slurs, tupletMarks, fermata ? fermataXml(fermata) : '')
                : '',
            ),
          })
          fermata = undefined
          tupletStart = ''
        } else {
          const notes = childrenOf(element, 'Note')
          const headless = notes.every(isHidden)
          const lyrics = childrenOf(element, 'Lyrics')
          const holding = sungOn(
            new Set(lyrics.map((lyric) => (numberAt(lyric, 'no') ?? 0) + 1)),
            notes.some((note) => !tiesOf(note).stop),
          )
          for (const lyric of lyrics) {
            const length = heldOf(lyric)
            if (length)
              holds.set(number, [
                ...held(),
                { verse: (numberAt(lyric, 'no') ?? 0) + 1, left: length },
              ])
          }
          const symbols = symbolsOn(element)
          const decorated = symbols.map((symbol) => ({
            symbol,
            ornaments: ornamentsNamed(symbol, mordentsSwapped),
          }))
          const ornamental = new Set(
            decorated.flatMap((each) => (each.ornaments.length > 0 ? [each.symbol] : [])),
          )
          const technical = symbols
            .flatMap((symbol) => nameOf(TECHNICAL, sideless(symbol)) ?? [])
            .map((name) => `<${name}/>`)
            .join('')
          const chordMarks = [
            tupletMarks,
            ...slurTags(element, 'stop'),
            ...slurTags(element, 'start'),
            articulationsXml(
              symbols.filter((symbol) => !ornamental.has(symbol) && !isTechnical(symbol)),
              ...readJazzMscx(element).map((mark) => jazzXml(mark)),
              ...breathsAfter(voice, element).map(breathXml),
            ),
            technical ? tag('technical', {}, technical) : '',
            fermata ? fermataXml(fermata) : '',
          ].join('')
          const arpeggioKind = textAt(element, 'Arpeggio', 'subtype')
          const arpeggio =
            arpeggioKind === undefined
              ? ''
              : arpeggioKind === '3'
                ? '<non-arpeggiate type="bottom"/>'
                : tag('arpeggiate', {
                    direction: { '1': 'up', '2': 'down', '4': 'up', '5': 'down' }[arpeggioKind],
                  })

          const ornaments = [
            ...childrenOf(element, 'Ornament').flatMap((each) => {
              const symbol = textAt(each, 'subtype') ?? ''
              const named = ornamentsNamed(symbol, mordentsSwapped)
              return named.length > 0 ? named : [otherOrnament(symbol)]
            }),
            ...decorated.flatMap((each) => each.ornaments),
          ]
          if (
            (trilled || childrenOf(element, 'Spanner').some(startsTrill)) &&
            !ornaments.includes(TRILL_MARK)
          )
            ornaments.unshift(TRILL_MARK)
          const single =
            textAt(element, 'TremoloSingleChord', 'subtype') ??
            textAt(element, 'Tremolo', 'subtype')
          if (single === 'buzzroll') ornaments.push(tag('tremolo', { type: 'unmeasured' }, '0'))
          else if (single?.startsWith('r'))
            ornaments.push(
              tag('tremolo', { type: 'single' }, String(STROKES.indexOf(single.slice(1)) + 1)),
            )
          if (twoNoteTremolo) ornaments.push(tag('tremolo', { type: 'stop' }, twoNoteTremolo))
          twoNoteTremolo = undefined
          const pair =
            textAt(element, 'TremoloTwoChord', 'subtype') ??
            (single?.startsWith('c') ? single : undefined)
          if (pair) {
            twoNoteTremolo = String(STROKES.indexOf(pair.slice(1)) + 1)
            ornaments.push(tag('tremolo', { type: 'start' }, twoNoteTremolo))
          }
          const ornamentXml = ornaments.length > 0 ? tag('ornaments', {}, ...ornaments) : ''
          fermata = undefined
          tupletStart = ''
          const xml = notes
            .map((note, index) => {
              const pitch = numberAt(note, 'pitch') ?? 60
              const { letter, alter } = spelledOf(numberAt(note, 'tpc') ?? 14)
              const ties = tiesOf(note)
              const endsLine = lineTies.has(tieEndKey(momentKey(number, momentOf(bar, at)), note))
              const bent = nameOf(QUARTER_TONES, textAt(note, 'Accidental', 'subtype') ?? '')
              const sounding = pitch + shiftAt(at)
              const head = nameOf(NOTEHEADS, textAt(note, 'head') ?? '')
              const glide = childrenOf(note, 'Spanner').find(
                (spanner) => spanner.attrs.type === 'Glissando' && childOf(spanner, 'next'),
              )
              const notations = [
                ties.stop
                  ? tag('tied', { type: 'stop', number: endsLine ? LINE_TIE : undefined })
                  : '',
                ties.start ? tiedStartXml(ties) : '',
                childOf(note, 'LaissezVib') ? tag('tied', { type: 'let-ring' }) : '',
                glide
                  ? tag('glissando', {
                      type: 'start',
                      'line-type': textAt(glide, 'Glissando', 'subtype') === '1' ? 'wavy' : 'solid',
                    })
                  : '',
                index === 0 ? chordMarks + ornamentXml : '',
                arpeggio,
                fingeringsXml(note),
              ].join('')
              const octave = Math.round((sounding - alter - (STEPS[letter] ?? 0)) / 12) - 1
              return tag(
                'note',
                {
                  color: colourXml(note),
                  dynamics: textAt(note, 'play') === '0' ? 0 : undefined,
                },
                index > 0 ? '<chord/>' : '',
                heardXml({ letter, alter: Number(bent ?? alter), octave }, drums),
                text('duration', divisionsOf(length)),
                ties.stop ? tag('tie', { type: 'stop' }) : '',
                ties.start ? tag('tie', { type: 'start' }) : '',
                tailWith(
                  bracketedAccidental(note),
                  [
                    textAt(element, 'noStem') === '1' || textAt(element, 'Stem', 'visible') === '0'
                      ? text('stem', 'none')
                      : '',
                    headless ? text('notehead', 'none') : head ? text('notehead', head) : '',
                  ].join(''),
                ),
                notations ? tag('notations', {}, notations) : '',
                index === 0 ? lyrics.map(lyricXml).join('') + holding : '',
              )
            })
            .join('')
          events.push({ at, length, xml })
          if (gracesAfter) events.push({ at: add(at, length), xml: gracesAfter, length: ZERO })
          gracesAfter = ''
        }
        trilled = false
        pass(length)
        break
      }
      default:
        if (UNREAD_SIGNS.has(element.name)) marks.push(unreadXml(element.name))
        break
    }
  }
  if (fermata) onBarFermata(fermata)
  placeMarks()
  return events.map((event) => {
    const under = figured
      .filter((each) => !less(each.at, event.at) && less(each.at, add(event.at, event.length)))
      .toSorted((a, b) => (less(a.at, b.at) ? -1 : 1))
      .map((each) => ({ after: divisionsOf(sub(each.at, event.at)), rows: each.rows }))
    return under.length > 0
      ? { ...event, xml: figuredBassRun(under, divisionsOf(event.length)) + event.xml }
      : event
  })
}

interface Heard {
  readonly letter: string
  readonly alter: number
  readonly octave: number
}

const heardXml = ({ letter, alter, octave }: Heard, drums: boolean): string =>
  drums
    ? tag('unpitched', {}, text('display-step', letter), text('display-octave', octave))
    : tag(
        'pitch',
        {},
        text('step', letter),
        alter === 0 ? '' : text('alter', alter),
        text('octave', octave),
      )

interface Ties {
  readonly isLine: boolean
  readonly start: boolean
  readonly stop: boolean
  readonly look: CurveLook
}

const tiedStartXml = ({ look: { side, dashed }, isLine }: Ties): string =>
  tag('tied', {
    type: 'start',
    number: isLine ? LINE_TIE : undefined,
    orientation: side && (side === 'above' ? 'over' : 'under'),
    'line-type': dashed ? 'dashed' : undefined,
  })

function tiesOf(note: XmlElement): Ties {
  const spanners = childrenOf(note, 'Spanner').filter((spanner) => spanner.attrs.type === 'Tie')
  return {
    isLine: spanners.some(isLineTie),
    look: curveLookOf(
      childrenOf(note, 'Tie')[0] ?? spanners.flatMap((spanner) => childrenOf(spanner, 'Tie'))[0],
    ),
    start:
      spanners.some((spanner) => childOf(spanner, 'next')) || childrenOf(note, 'Tie').length > 0,
    stop:
      spanners.some((spanner) => childOf(spanner, 'prev')) ||
      childrenOf(note, 'endSpanner').length > 0,
  }
}

interface Hold {
  readonly verse: number
  readonly left: Frac
}

function heldOf(lyric: XmlElement): Frac | undefined {
  const fraction = readFrac(textAt(lyric, 'ticks_f'))
  if (fraction) return less(ZERO, fraction) ? fraction : undefined
  const ticks = numberAt(lyric, 'ticks')
  return ticks ? frac(ticks, 1920) : undefined
}

const isItalic = (lyric: XmlElement): boolean => {
  const words = childOf(lyric, 'text')
  const whole = words && childrenOf(words, 'i').map(textOf).join('')
  return (
    (whole !== undefined && whole !== '' && whole === textOf(words)) ||
    (numberAt(lyric, 'fontStyle') ?? 0) === 2
  )
}

function lyricXml(lyric: XmlElement): string {
  const verse = (numberAt(lyric, 'no') ?? 0) + 1
  const syllabic = textAt(lyric, 'syllabic') ?? 'single'
  const held = heldOf(lyric)
  return tag(
    'lyric',
    { number: verse },
    text('syllabic', SYLLABIC.has(syllabic) ? syllabic : 'single'),
    text(
      'text',
      markText(childOf(lyric, 'text')),
      isItalic(lyric) ? { 'font-style': 'italic' } : {},
    ),
    held ? tag('extend', { type: 'start' }) : '',
  )
}

const unreadHarmony = (name: string) => tag('harmony', {}, tag('kind', { text: name }, 'other'))

function lookOfMscx(element: XmlElement): ChordLook | undefined {
  if (textAt(element, 'visible') === '0') return 'hidden'
  return childOf(element, 'leftParen') ? 'bracketed' : undefined
}

function degreeText(degree: XmlElement): string {
  const value = textAt(degree, 'degree-value') ?? ''
  if (textAt(degree, 'degree-type') === 'subtract') return `no${value}`
  const alter = numberAt(degree, 'degree-alter') ?? 0
  if (alter === 0) return `add${value}`
  return (alter > 0 ? '#'.repeat(alter) : 'b'.repeat(-alter)) + value
}

function harmonyOfMscx(element: XmlElement, shownFifths: number): string | undefined {
  const info = childOf(element, 'harmonyInfo') ?? element
  const root = numberAt(info, 'root')
  const quality = (textAt(info, 'name') ?? '') + childrenOf(info, 'degree').map(degreeText).join('')
  if (readChordEntry(quality, undefined) === NO_CHORD_ENTRY) return NO_CHORD_XML
  if (root === undefined) return quality ? unreadHarmony(quality) : undefined
  const name = (tpc: number) => {
    const { letter, alter } = spelledOf(tpcMoved(tpc, shownFifths))
    return letter + (alter > 0 ? '#'.repeat(alter) : 'b'.repeat(-alter))
  }
  const base = numberAt(info, 'bass') ?? numberAt(info, 'base')
  const chord = readChordSymbol(name(root) + quality + (base === undefined ? '' : `/${name(base)}`))
  return chord ? harmonyXml(chord, 0, lookOfMscx(element)) : unreadHarmony(quality)
}

interface NoteValue {
  readonly type: string
  readonly dots: number
}

interface SpelledPitch {
  readonly pitch: number
  readonly tpc: number
  readonly shownTpc: number
}

const pitchMscx = ({ pitch, tpc, shownTpc }: SpelledPitch) =>
  text('pitch', pitch) + text('tpc', tpc) + (shownTpc === tpc ? '' : text('tpc2', shownTpc))

interface SlurStart {
  readonly number: string
  readonly look: string
}

interface SlurEnd extends Place {
  readonly look: string
}

interface MscxEvent {
  at: Frac
  length: Frac
  type: string
  look: string
  dots: number
  rest: boolean
  measureRest: boolean
  tuplet?: { actual: number; normal: number; base: NoteValue | undefined; ends: boolean }
  tupletLook: string
  notes: (SpelledPitch & {
    tieStart: boolean
    tieStop: boolean
    letRing?: true
    tieLook: string
    look: string
    glide?: 'solid' | 'wavy'
    finger?: string
    bracketed?: { readonly subtype: string; readonly brackets: string }
  })[]
  articulations: string[]
  jazz: JazzMark[]
  breaths: string[]
  fermata: string | undefined
  hidden: boolean

  arpeggio: number | undefined

  ornaments: string[]

  inTremoloPair: boolean

  slurStarts: SlurStart[]
  slurStops: string[]
  slurTo: SlurEnd[]
  slurFrom: Place[]
  lyrics: {
    verse: number
    syllabic: string
    text: string
    italic: boolean
    extend: boolean
  }[]
  extendStops: number[]

  marks: string[]
  within: { at: Frac; xml: string }[]

  graces: {
    appoggiatura: boolean
    notes: (SpelledPitch & { tieStart: boolean; tieLook: string; tieTo?: Place })[]
    slurStarts: SlurStart[]
    slurTo: SlurEnd[]
  }[]

  held: Map<number, Frac>

  tieTo: Map<number, Place>
  tieFrom: Map<number, Place>
  glideTo?: Place
  glideFrom?: Place
  bar: number
}

function normalValueOf(modification: XmlElement): NoteValue | undefined {
  const type = typeName(textAt(modification, 'normal-type') ?? '')
  return type ? { type, dots: childrenOf(modification, 'normal-dot').length } : undefined
}

function tupletFrom(
  events: readonly MscxEvent[],
  tuplet: NonNullable<MscxEvent['tuplet']>,
): { base: NoteValue; length: Frac } {
  const lengths: Frac[] = []
  let length = ZERO
  for (const event of events) {
    if (!event.tuplet) break
    length = add(length, event.length)
    lengths.push(length)
    if (event.tuplet.ends) break
  }
  const ends = events[lengths.length - 1]?.tuplet?.ends
  const unitOf = (whole: Frac) => valueOf(mul(whole, frac(1, tuplet.normal)))
  const plain = lengths.find((each) => unitOf(each)?.dots === 0)
  const base = tuplet.base ??
    (ends ? unitOf(length) : plain && unitOf(plain)) ?? {
      type: events[0]?.type ?? 'eighth',
      dots: 0,
    }
  const full = mul(dotted(valueLength(base.type) ?? frac(1, 8), base.dots), frac(tuplet.normal))
  return { base, length: ends ? length : full }
}

interface Place {
  readonly bar: number
  readonly at: Frac
  readonly voice?: number
  readonly staff?: number
  readonly grace?: number
}

interface Line {
  readonly type: 'HairPin' | 'Pedal' | 'Ottava' | 'TextLine'
  readonly kind: number
  readonly shift?: number
  readonly words?: string
  readonly wordsAtEnd?: boolean
  readonly style?: string
  readonly thick?: boolean
  readonly hidden?: boolean
  readonly niente?: boolean
  readonly staff: number
  readonly voice: number
  readonly from: Place
  readonly to: Place
  readonly hook?: number
}

interface MscxBar {
  len?: Frac
  time?: [number, number]
  beamGroups?: readonly number[]
  printedBeats?: string
  key?: number
  shownKey?: number
  mode?: string

  symbol?: string

  signs: string[]

  ending?: { numbers: string; label: string; bars: number; closed: boolean }

  barLine?: string
  fermata?: string
  startRepeat: boolean
  endRepeat?: number
  breakAfter?: 'line' | 'page'
  irregular: boolean
  noOffset: number

  clefs: Map<number, { at: Frac; name: string; hidden: boolean }[]>

  voices: Map<string, MscxEvent[]>

  timed: Map<number, { at: Frac; xml: string }[]>

  later: { staff: number; voice: number; at: Frac; xml: string }[]
}

const wordsBeside = (direction: XmlElement, words: XmlElement): readonly XmlElement[] =>
  childrenOf(direction, 'direction-type')
    .map((type) => childrenOf(type, 'words'))
    .find((all) => all.includes(words)) ?? []

const styledWords = (words: string, attrs: Readonly<Record<string, string>>): string => {
  const italic =
    attrs['font-style'] === 'italic' ? tag('i', {}, escapeXml(words)) : escapeXml(words)
  return attrs['font-weight'] === 'bold' ? tag('b', {}, italic) : italic
}

interface BeatValue {
  readonly unit: string
  readonly dotted: boolean
}

const beatValuesOf = (metronome: XmlElement): readonly BeatValue[] => {
  const marks = elementsOf(metronome)
  return marks.flatMap((mark, at) =>
    mark.name === 'beat-unit'
      ? [{ unit: textOf(mark), dotted: marks[at + 1]?.name === 'beat-unit-dot' }]
      : [],
  )
}

const quartersIn = ({ unit, dotted: isDotted }: BeatValue): number => {
  const value = valueLength(typeName(unit) ?? 'quarter') ?? frac(1, 4)
  return ((4 * value.n) / value.d) * (isDotted ? 1.5 : 1)
}

const beatMscx = ({ unit, dotted: isDotted }: BeatValue): string =>
  text('sym', BEAT_SYMBOLS[unit] ?? BEAT_SYMBOLS.quarter ?? '') +
  (isDotted ? text('sym', BEAT_DOT) : '')

interface TempoRead {
  readonly xml: string
  readonly perMinute: number
}

function tempoMscx(
  kinds: readonly XmlElement[],
  sound: XmlElement | undefined,
  before: number,
): TempoRead | undefined {
  const metronome = kinds.find((kind) => kind.name === 'metronome')
  const [beat = { unit: 'quarter', dotted: false }, equal] = metronome
    ? beatValuesOf(metronome)
    : []
  const tempoXml = (perMinute: number, unseen: boolean, follows: boolean, shown: string) => ({
    perMinute,
    xml: tag(
      'Tempo',
      {},
      unseen ? text('visible', 0) : '',
      text('tempo', Math.round((perMinute / 60) * 1e6) / 1e6),
      follows ? text('followText', 1) : '',
      tag('text', {}, shown),
    ),
  })
  if (equal)
    return tempoXml(
      (before * quartersIn(equal)) / quartersIn(beat),
      isUnseen(metronome?.attrs ?? {}),
      true,
      `${beatMscx(beat)} = ${beatMscx(equal)}`,
    )
  const speed = metronome && textAt(metronome, 'per-minute')
  const quarters = quartersIn(beat)
  const perMinute = Number(sound?.attrs.tempo ?? Number.parseFloat(speed ?? '') * quarters)
  if (!(perMinute > 0)) return undefined
  const all = kinds.filter((kind) => kind.name === 'words' && textOf(kind).trim() !== '')
  const said = all.filter((kind) => textOf(kind).trim() !== 'c.')
  const words = said.map((kind) => styledWords(textOf(kind).trim(), kind.attrs)).join(' ')
  const about = all.length > said.length ? 'c. ' : ''
  const mark = speed !== undefined || !words
  const bracketed = metronome?.attrs.parentheses === 'yes'
  const shown = mark
    ? `${bracketed ? '(' : ''}${beatMscx(beat)} = ${about}${speed ?? Math.round(perMinute / quarters)}${bracketed ? ')' : ''}`
    : ''
  const unseen = said.every(({ attrs }) => isUnseen(attrs)) && (!speed || isUnseen(metronome.attrs))
  return tempoXml(perMinute, unseen, mark, [words, shown].filter(Boolean).join(' '))
}

const typeName = (type: string) => VALUES.find(([name]) => name === type)?.[0]

function valueOf(length: Frac): NoteValue | undefined {
  for (const [name, value] of VALUES)
    for (let dots = 0; dots <= 3; dots += 1) {
      const total = dotted(value, dots)
      if (total.n === length.n && total.d === length.d) return { type: name, dots }
    }
  return undefined
}

export function musicXmlToMscx(musicXml: string): string {
  const root = parseXml(musicXml)
  const movementTitle = textAt(root, 'movement-title') ?? ''
  const title = textAt(root, 'work', 'work-title') ?? movementTitle
  const movement = movementTitle === title ? '' : movementTitle
  const subtitle = subtitleOf(root, title, movementTitle)
  const creators = childrenOf(childOf(root, 'identification') ?? EMPTY, 'creator')
  const creator = (type: string) => textOf(creators.find((element) => element.attrs.type === type))
  const composer = creator('composer')
  const lyricist = creator('lyricist')
  const rights = textAt(root, 'identification', 'rights') ?? ''
  const origin = textAt(root, 'identification', 'source') ?? ''
  const appData = childrenOf(
    childAt(root, 'identification', 'miscellaneous') ?? EMPTY,
    'miscellaneous-field',
  ).find((field) => field.attrs.name === APP_FIELD)
  const names = new Map(
    childrenOf(childOf(root, 'part-list') ?? EMPTY, 'score-part').map((part) => [
      part.attrs.id ?? '',
      textAt(part, 'part-name') ?? '',
    ]),
  )
  const beamed =
    musicXml.includes('<beam') ||
    textAt(root, 'identification', 'encoding', 'software') === SOFTWARE
  const concert = childAt(root, 'defaults', 'concert-score') !== undefined
  const instruments = new Map(
    childrenOf(childOf(root, 'part-list') ?? EMPTY, 'score-part')
      .flatMap((part) => childrenOf(part, 'score-instrument'))
      .map((each) => [each.attrs.id ?? '', textAt(each, 'instrument-name') ?? '']),
  )
  const parts = childrenOf(root, 'part').map((part) => ({
    ...readPart(part, instruments, beamed, concert),
    hiding: hidingStaves(part),
    ossia: isOssiaPart(part),
  }))

  let staffId = 0
  const partDefs = parts
    .map((part, index) => {
      const name = names.get(childrenOf(root, 'part')[index]?.attrs.id ?? '') ?? ''
      const staves = Array.from({ length: part.staves }, (_, staff) =>
        tag(
          'Staff',
          { id: (staffId += 1) },
          tag(
            'StaffType',
            { group: 'pitched' },
            text('name', 'stdNormal'),
            part.ossia ? text('small', 1) : '',
          ),
          part.ossia ? text('cutaway', 1) : '',
          (part.openingClefs[staff] ?? 'G') === 'G'
            ? ''
            : text('defaultClef', part.openingClefs[staff] ?? 'G'),
          part.staves > 2 && part.hiding.has(staff + 1) ? text('hideWhenEmpty', 1) : '',
          staff === 0 && part.staves > 1
            ? tag('bracket', { type: 1, span: part.staves, col: 0 })
            : '',
          staff === 0 && part.staves > 1 ? text('barLineSpan', 1) : '',
        ),
      )
      return tag(
        'Part',
        { id: index + 1 },
        ...staves,
        text('trackName', name || 'Piano'),
        tag(
          'Instrument',
          { id: 'piano' },
          text('longName', name),
          text('trackName', name || 'Piano'),
          transposesMscx(part.transposition),
          text('instrumentId', 'keyboard.piano'),
          ...part.openingClefs.map((clef, staff) =>
            clef === 'G' ? '' : tag('clef', { staff: staff + 1 }, clef),
          ),
          PIANO_SOUND,
        ),
      )
    })
    .join('')

  let first = true
  const staffBodies = parts.flatMap((part) =>
    Array.from({ length: part.staves }, (_, staff) => {
      const frame =
        first && (title || subtitle || composer || lyricist)
          ? tag(
              'VBox',
              {},
              text('height', 10),
              title ? tag('Text', {}, text('style', 'title'), text('text', title)) : '',
              subtitle ? tag('Text', {}, text('style', 'subtitle'), text('text', subtitle)) : '',
              movement ? tag('Text', {}, text('style', 'subtitle'), text('text', movement)) : '',
              composer ? tag('Text', {}, text('style', 'composer'), text('text', composer)) : '',
              lyricist ? tag('Text', {}, text('style', 'poet'), text('text', lyricist)) : '',
            )
          : ''

      const top = first
      first = false
      return tag(
        'Staff',
        { id: 0 },
        frame,
        ...part.bars.map((bar, index) => barMscx(part.bars, bar, index, staff, top)),
      )
    }),
  )
  let id = 0
  const staffXml = staffBodies.map((body) =>
    body.replace('<Staff id="0">', `<Staff id="${(id += 1)}">`),
  )

  const metas = [
    ['workTitle', title],
    ['workNumber', textAt(root, 'work', 'work-number')],
    ['movementTitle', movement],
    ['composer', composer],
    ['lyricist', lyricist],
    ['copyright', rights],
    ['source', origin],
    ...CREDITS.map(([name, type]) => [name, creator(type)]),
  ]
    .map(([name, value]) => tag('metaTag', { name }, escapeXml(value ?? '')))
    .join('')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<museScore version="4.20">',
    tag(
      'Score',
      {},
      text('Division', DIVISIONS),
      metas,
      appData ? tag('metaTag', { name: APP_META }, escapeXml(textOf(appData))) : '',
      partDefs,
      ...staffXml,
    ),
    '</museScore>',
    '',
  ].join('\n')
}

const isOssiaPart = (part: XmlElement): boolean =>
  childrenOf(part, 'measure').some((measure) =>
    childrenOf(measure, 'attributes').some((attributes) =>
      childrenOf(attributes, 'staff-details').some(
        (details) => textAt(details, 'staff-type') === 'ossia',
      ),
    ),
  )

const hidingStaves = (part: XmlElement): ReadonlySet<number> =>
  new Set(
    childrenOf(part, 'measure').flatMap((measure) =>
      childrenOf(measure, 'attributes').flatMap((attributes) =>
        childrenOf(attributes, 'staff-details').flatMap(({ attrs }) =>
          attrs['print-object'] === undefined ? [] : [Number(attrs.number ?? '1')],
        ),
      ),
    ),
  )

const PIANO_SOUND = tag('Channel', {}, tag('program', { value: 0 }))

const transposesMscx = ({ steps, semitones }: Transposition): string =>
  semitones === 0 ? '' : text('transposeDiatonic', steps) + text('transposeChromatic', semitones)

const instrumentMscx = (name: string, transposition: Transposition): string =>
  tag(
    'Instrument',
    { id: 'piano' },
    text('longName', name),
    text('trackName', name),
    transposesMscx(transposition),
    text('instrumentId', 'keyboard.piano'),
    PIANO_SOUND,
  )

const DEFAULT_TEMPO = 120

const voiceIn = (element: XmlElement): number =>
  (Math.max(1, numberAt(element, 'voice') ?? 1) - 1) % VOICES

function readPart(
  part: XmlElement,
  instruments: ReadonlyMap<string, string>,
  beamed: boolean,
  concert: boolean,
): { staves: number; openingClefs: string[]; bars: MscxBar[]; transposition: Transposition } {
  let instrument: Transposition | undefined
  let opening: Transposition | undefined
  let key = 0
  let shifts: StaffShifts = new Map()
  const raisedOn = (staff: number) => shiftOn(shifts, staff + 1).written
  const shownTpc = (tpc: number) => tpcMoved(tpc, -fifthsMoved(instrument ?? UNTRANSPOSED))
  let divisions = 1
  let staves = 1
  let time: [number, number] = [4, 4]
  const openingClefs: string[] = []
  const bars: MscxBar[] = []

  let openEnding: { bar: number; numbers: string; label: string } | undefined

  const lines: Line[] = []
  const openLines = new Map<string, Omit<Line, 'to'>>()
  const lineKey = ({ staff, type, voice }: Pick<Line, 'staff' | 'type' | 'voice'>, name = '') =>
    `${staff}:${type}:${type === 'HairPin' ? name : voice}`
  const startLine = (line: Omit<Line, 'to'>, name?: string) =>
    openLines.set(lineKey(line, name), line)
  const endLine = (
    line: Pick<Line, 'staff' | 'type' | 'voice'>,
    to: Place,
    name?: string,
    end: Pick<Line, 'hook' | 'niente'> = {},
  ) => {
    const key = lineKey(line, name)
    const open = openLines.get(key)
    if (open) lines.push({ ...open, to, ...end })
    openLines.delete(key)
  }
  let perMinute = DEFAULT_TEMPO
  let nextNumber = 1
  childrenOf(part, 'measure').forEach((measure, barIndex) => {
    const { number, implicit } = numberedBar(measure)
    const noOffset = number === undefined || implicit ? 0 : number - nextNumber
    if (!implicit) nextNumber += noOffset + 1
    const bar: MscxBar = {
      irregular: implicit,
      noOffset,
      startRepeat: false,
      clefs: new Map(),
      voices: new Map(),
      timed: new Map(),
      later: [],
      signs: [],
    }
    let at = ZERO
    let end = ZERO
    let last: MscxEvent | undefined
    const pending = new Map<number, string[]>()

    const pendingGraces = new Map<string, MscxEvent['graces']>()
    let figures: { after: Frac; lasts: Frac | undefined; rows: readonly FigureRow[] }[] = []
    let figured = ZERO
    const length = (duration: number) => frac(duration, divisions * 4)
    for (const element of measure.children) {
      if (typeof element === 'string') continue
      switch (element.name) {
        case 'print': {
          const previous = bars[barIndex - 1]
          if (previous && element.attrs['new-page'] === 'yes') previous.breakAfter = 'page'
          else if (previous && element.attrs['new-system'] === 'yes') previous.breakAfter = 'line'
          break
        }
        case 'attributes': {
          divisions = numberAt(element, 'divisions') ?? divisions
          staves = numberAt(element, 'staves') ?? staves
          const stated = shiftsIn(element, concert)
          const transposes = stated.size > 0
          if (transposes) {
            shifts = shiftsAfter(shifts, stated)
            instrument = shiftOn(shifts, 1).instrument
            opening ??= instrument
          }
          const fifths = numberAt(element, 'key', 'fifths')
          if (fifths !== undefined) key = keyMoved(fifths, fifthsMoved(raisedOn(0)))
          if (fifths !== undefined || (transposes && barIndex > 0)) {
            bar.key = key
            bar.shownKey = keyMoved(bar.key, -fifthsMoved(instrument ?? UNTRANSPOSED))
            const mode = textAt(element, 'key', 'mode')
            if (mode) bar.mode = mode
          }
          const timeElement = childOf(element, 'time')
          const beats = timeElement ? childrenOf(timeElement, 'beats').map(textOf) : []
          const groups = beats.flatMap((each) => each.split('+')).map(Number)
          const beatType = timeElement && numberAt(timeElement, 'beat-type')
          if (beatType !== undefined && groups.length > 0 && groups.every((each) => each > 0)) {
            time = [sumOf(groups), beatType]
            bar.time = time
            if (groups.length > 1) bar.beamGroups = groups
            if (groups.length > 1 && beats.length === 1) bar.printedBeats = groups.join('+')
            const symbol = timeElement?.attrs.symbol
            if (symbol === 'common' || symbol === 'cut') bar.symbol = symbol
          }
          for (const clef of childrenOf(element, 'clef')) {
            const staff = Number(clef.attrs.number ?? '1') - 1
            const name = clefName(
              textAt(clef, 'sign') ?? 'G',
              numberAt(clef, 'line') ?? 2,
              numberAt(clef, 'clef-octave-change') ?? 0,
            )
            const hidden = clef.attrs['print-object'] === 'no'
            const opens = barIndex === 0 && at.n === 0
            if (opens) openingClefs[staff] = name
            if (!opens || hidden)
              bar.clefs.set(staff, [...(bar.clefs.get(staff) ?? []), { at, name, hidden }])
          }
          break
        }
        case 'backup':
          at = sub(at, length(numberAt(element, 'duration') ?? 0))
          break
        case 'forward':
          at = add(at, length(numberAt(element, 'duration') ?? 0))
          if (less(end, at)) end = at
          break
        case 'barline': {
          const middle =
            element.attrs.location === 'middle'
              ? barLineMscx(textAt(element, 'bar-style') ?? '')
              : undefined
          if (middle)
            for (let staff = 0; staff < staves; staff += 1)
              bar.timed.set(staff, [
                ...(bar.timed.get(staff) ?? []),
                { at, xml: tag('BarLine', {}, middle) },
              ])
          if (element.attrs.location === 'middle') break
          const ending = childOf(element, 'ending')
          if (ending?.attrs.type === 'start')
            openEnding = {
              bar: barIndex,
              numbers: (ending.attrs.number ?? '1').replace(/\s+/g, ''),
              label: textOf(ending) || `${(ending.attrs.number ?? '1').trim()}.`,
            }
          else if (ending && openEnding) {
            const started = bars[openEnding.bar] ?? (openEnding.bar === barIndex ? bar : undefined)
            if (started)
              started.ending = {
                numbers: openEnding.numbers,
                label: openEnding.label,
                bars: barIndex - openEnding.bar + 1,
                closed: ending.attrs.type === 'stop',
              }
            openEnding = undefined
          }
          const repeat = childOf(element, 'repeat')
          const fermata = childOf(element, 'fermata')
          if (fermata && element.attrs.location !== 'left')
            bar.fermata = textOf(fermata) || 'normal'
          if (repeat?.attrs.direction === 'forward') bar.startRepeat = true
          if (repeat?.attrs.direction === 'backward')
            bar.endRepeat = Number(repeat.attrs.times ?? '2')
          else if ((element.attrs.location ?? 'right') === 'right') {
            const barLine = barLineMscx(textAt(element, 'bar-style') ?? '')
            if (barLine) bar.barLine = barLine
          }
          break
        }
        case 'direction': {
          const staff = (numberAt(element, 'staff') ?? 1) - 1

          const voice = voiceIn(element)
          const offset = length(numberAt(element, 'offset') ?? 0)
          const when = add(at, offset)
          const here = { bar: barIndex, at: when }
          const from = { staff, voice, from: here }
          const kinds = childrenOf(element, 'direction-type')
            .flatMap((type) => type.children)
            .filter((child): child is XmlElement => typeof child !== 'string')
          const below = element.attrs.placement === 'below'
          const marks = pending.get(staff) ?? []
          const dashes = kinds.find((kind) => kind.name === 'dashes')
          const swell =
            dashes?.attrs.type === 'start'
              ? kinds.find((kind) => kind.name === 'words' && /\b(cresc|dim)/.test(textOf(kind)))
              : undefined
          if (dashes?.attrs.type === 'stop' || swell)
            endLine({ ...from, type: 'HairPin' }, here, dashes?.attrs.number)
          if (swell)
            startLine(
              {
                ...from,
                type: 'HairPin',
                kind: textOf(swell).includes('dim') ? 3 : 2,
                words: textOf(swell),
              },
              dashes?.attrs.number,
            )
          const onLine = kinds.some(
            (kind) => kind.name === 'bracket' && kind.attrs.id?.endsWith(WORDED_LINE),
          )
            ? kinds.find((kind) => kind.name === 'words')
            : undefined
          const tempo = tempoMscx(kinds, childOf(element, 'sound'), perMinute)
          perMinute = tempo?.perMinute ?? perMinute
          const loud = kinds.find((kind) => kind.name === 'dynamics')
          const changed = instruments.get(
            childAt(element, 'sound', 'instrument-change')?.attrs.id ?? '',
          )
          const said = (xml: string) => {
            if (less(ZERO, offset)) bar.later.push({ staff, voice, at: when, xml })
            else marks.push(xml)
          }
          if (tempo) said(tempo.xml)
          for (const kind of kinds) {
            const unseen = isUnseen(kind.attrs) ? text('visible', 0) : ''
            const pieces = kind.name === 'words' ? wordsBeside(element, kind) : []
            if (kind.name === 'words' && kind !== pieces[0]) continue
            if (kind.name === 'dynamics') {
              if (kind === loud) said(dynamicMscx(kinds, unseen))
            } else if (kind.name === 'segno') {
              bar.signs.push(MARKERS.segno)
            } else if (kind.name === 'coda') {
              bar.signs.push(MARKERS.codab)
            } else if (
              kind.name === 'words' &&
              textOf(kind) &&
              !tempo &&
              !loud &&
              kind !== swell &&
              kind !== onLine
            ) {
              const words = pieces.map(rawText).join('').trim()
              const jump = JUMP_TARGETS[words]
              if (words.toLowerCase() === 'to coda') bar.signs.push(MARKERS.coda)
              else if (words.toLowerCase() === 'fine') bar.signs.push(MARKERS.fine)
              else if (jump)
                bar.signs.push(
                  tag(
                    'Jump',
                    {},
                    text('text', words),
                    text('jumpTo', jump[0]),
                    text('playUntil', jump[1]),
                    text('continueAt', jump[2]),
                  ),
                )
              else if (changed)
                said(
                  tag(
                    'InstrumentChange',
                    {},
                    instrumentMscx(changed, instrument ?? UNTRANSPOSED),
                    text('init', 1),
                    text('text', words),
                  ),
                )
              else
                said(
                  tag(
                    element.attrs.system === 'only-top' ? 'SystemText' : 'StaffText',
                    {},
                    unseen,
                    kind.attrs.enclosure === 'rectangle' ? text('frameType', 1) : '',
                    below ? text('placement', 'below') : '',
                    tag(
                      'text',
                      {},
                      pieces.map((each) => styledWords(rawText(each), each.attrs)).join(''),
                    ),
                  ),
                )
            } else if (kind.name === 'octave-shift') {
              const size = OTTAVA_SEMITONES[kind.attrs.size ?? '8'] ?? 12
              const type = kind.attrs.type ?? ''
              const shift = type === 'down' ? size : type === 'up' ? -size : 0
              endLine({ ...from, type: 'Ottava' }, here)
              if (shift !== 0) startLine({ ...from, type: 'Ottava', kind: 0, shift })
            } else if (kind.name === 'rehearsal' && textOf(kind)) {
              marks.push(tag('RehearsalMark', {}, text('text', textOf(kind))))
            } else if (kind.name === 'wedge') {
              const type = kind.attrs.type ?? ''
              const kindOf = type === 'crescendo' ? 0 : type === 'diminuendo' ? 1 : undefined
              const niente = kind.attrs.niente === 'yes' ? { niente: true } : {}
              const closing = kindOf === undefined ? niente : {}
              endLine({ ...from, type: 'HairPin' }, here, kind.attrs.number, closing)
              if (kindOf !== undefined)
                startLine(
                  {
                    ...from,
                    type: 'HairPin',
                    kind: kindOf,
                    hidden: isUnseen(kind.attrs),
                    ...niente,
                  },
                  kind.attrs.number,
                )
            } else if (kind.name === 'bracket') {
              const hook = kind.attrs['line-end'] === 'down' ? 1 : 0
              endLine({ ...from, type: 'TextLine' }, here, undefined, { hook })
              if (kind.attrs.type === 'start')
                startLine({
                  ...from,
                  type: 'TextLine',
                  kind: hook,
                  ...(onLine
                    ? { words: textOf(onLine), wordsAtEnd: onLine.attrs.halign === 'right' }
                    : {}),
                  style: kind.attrs['line-type'] ?? 'solid',
                  thick: kind.attrs.id?.startsWith('line-thick-') ?? false,
                })
            } else if (kind.name === 'pedal') {
              const type = kind.attrs.type ?? ''
              if (kind.attrs.number === '2') continue
              endLine({ ...from, type: 'Pedal' }, here)
              if (type === 'start' || type === 'change')
                startLine({ ...from, type: 'Pedal', kind: 0 })
            }
          }
          pending.set(staff, marks)
          break
        }
        case 'figured-bass': {
          const lasts = numberAt(element, 'duration')
          const run = lasts === undefined ? undefined : length(lasts)
          figures.push({ after: figured, lasts: run, rows: readFiguredBass(element) })
          if (run) figured = add(figured, run)
          break
        }
        case 'harmony': {
          const chord = readHarmony(element)
          const staff = (numberAt(element, 'staff') ?? 1) - 1
          const stand = (xml: string) =>
            bar.timed.set(staff, [...(bar.timed.get(staff) ?? []), { at: when, xml }])
          const when = add(at, length(numberAt(element, 'offset') ?? 0))
          if (!chord) {
            if (textAt(element, 'kind') === 'none')
              stand(tag('Harmony', {}, text('name', NO_CHORD_TEXT)))
            break
          }
          const shown = ({ letter, accidental }: SpelledNote) =>
            shownTpc(tpcMoved(tpcOf(letter, accidental), fifthsMoved(raisedOn(staff))))

          const look = harmonyLook(element)
          stand(
            tag(
              'Harmony',
              {},
              look === 'hidden' ? text('visible', 0) : '',
              look === 'bracketed' ? '<leftParen/>' : '',
              text('root', shown(chord.root)),
              text('name', qualitySuffix(chord.quality)),
              chord.bass ? text('base', shown(chord.bass)) : '',
              look === 'bracketed' ? '<rightParen/>' : '',
            ),
          )
          break
        }
        case 'note': {
          const staff = (numberAt(element, 'staff') ?? 1) - 1
          const voice = voiceIn(element)
          const key = `${staff}:${voice}`
          const duration = length(numberAt(element, 'duration') ?? 0)
          if (!childOf(element, 'grace')) {
            for (const { after, lasts, rows } of figures)
              if (rows.some(isWritten))
                bar.later.push({
                  staff,
                  voice,
                  at: add(at, after),
                  xml: figuredBassMscx(rows, fracText(lasts ?? duration)),
                })
            figures = []
            figured = ZERO
          }
          const pitch = childOf(element, 'pitch')
          const ties = childrenOf(element, 'tie')
          const notations = childrenOf(element, 'notations')
          const inNotations = (name: string) =>
            notations.flatMap((holder) => childrenOf(holder, name))
          const slursOf = (type: 'start' | 'stop') =>
            inNotations('slur').filter((slur) => slur.attrs.type === type)
          const slurStarts = slursOf('start').map(({ attrs }) => ({
            number: attrs.number ?? '1',
            look:
              curveMscx({
                ...sideIn(attrs.placement, 'above', 'below'),
                dashed: isDashed(attrs['line-type']),
              }) + (isUnseen(attrs) ? text('visible', 0) : ''),
          }))
          const tie = inNotations('tied').find(({ attrs }) => attrs.type === 'start')?.attrs
          const fingered = readFingeringXml(
            inNotations('technical').flatMap((holder) => childrenOf(holder, 'fingering')),
          )
          const accidental = childOf(element, 'accidental')
          const brackets = bracketsWritten(accidental)
          const subtype = accidental && BRACKETED_ACCIDENTALS[textOf(accidental)]
          const alter = (pitch && numberAt(pitch, 'alter')) ?? 0
          const whole = Math.trunc(alter)
          const raised = raisedOn(staff)
          const tpc =
            pitch && tpcMoved(tpcOf(textAt(pitch, 'step') ?? 'C', whole), fifthsMoved(raised))
          const note =
            pitch && tpc !== undefined
              ? {
                  pitch:
                    raised.semitones +
                    ((numberAt(pitch, 'octave') ?? 4) + 1) * 12 +
                    (STEPS[textAt(pitch, 'step') ?? 'C'] ?? 0) +
                    whole,
                  tpc,
                  shownTpc: shownTpc(tpc),
                  tieStart: ties.some((tie) => tie.attrs.type === 'start'),
                  tieStop: ties.some((tie) => tie.attrs.type === 'stop'),
                  tieLook:
                    (tie?.number === String(LINE_TIE) ? text('z', LINE_TIE_LAYER) : '') +
                    curveMscx({
                      ...sideIn(tie?.orientation, 'over', 'under'),
                      dashed: isDashed(tie?.['line-type']),
                    }),
                  ...(inNotations('tied').some((tied) => tied.attrs.type === 'let-ring')
                    ? { letRing: true as const }
                    : {}),
                  look: [
                    QUARTER_TONES[alter]
                      ? tag('Accidental', {}, text('subtype', QUARTER_TONES[alter] ?? ''))
                      : '',
                    NOTEHEADS[textAt(element, 'notehead') ?? '']
                      ? text('head', NOTEHEADS[textAt(element, 'notehead') ?? ''] ?? '')
                      : '',
                    textAt(element, 'notehead') === 'none' ? text('visible', 0) : '',
                    element.attrs.color && element.attrs.color !== UNSEEN_COLOUR
                      ? colourMscx(element.attrs.color)
                      : '',
                    element.attrs.dynamics === '0' ? text('play', 0) : '',
                  ].join(''),
                  ...glideOf(inNotations('glissando')),
                  ...(fingered ? { finger: fingeringText(fingered.finger, fingered.marks) } : {}),
                  ...(brackets && subtype
                    ? { bracketed: { subtype, brackets: brackets.museScore } }
                    : {}),
                }
              : undefined
          if (childOf(element, 'grace')) {
            if (!note) break
            const graces = pendingGraces.get(key) ?? []
            if (childOf(element, 'chord') && graces.length > 0)
              graces[graces.length - 1]?.notes.push(note)
            else
              graces.push({
                appoggiatura: childOf(element, 'grace')?.attrs.slash !== 'yes',
                notes: [note],
                slurStarts,
                slurTo: [],
              })
            pendingGraces.set(key, graces)
            break
          }
          const signs = signsOnNote(element)
          if (childOf(element, 'chord') && last && note) {
            last.notes.push(note)
            addSigns(last, signs)
            break
          }
          const modification = childOf(element, 'time-modification')
          const tuplet = modification
            ? {
                actual: numberAt(modification, 'actual-notes') ?? 3,
                normal: numberAt(modification, 'normal-notes') ?? 2,
                base: normalValueOf(modification),
                ends: inNotations('tuplet').some((each) => each.attrs.type === 'stop'),
              }
            : undefined
          const measureRest = childOf(element, 'rest')?.attrs.measure === 'yes'
          const written = tuplet ? mul(duration, frac(tuplet.actual, tuplet.normal)) : duration
          const typed = typeName(textAt(element, 'type') ?? '')
          const value = typed
            ? { type: typed, dots: childrenOf(element, 'dot').length }
            : (valueOf(written) ?? { type: 'quarter', dots: 0 })
          const stem = textAt(element, 'stem')
          const event: MscxEvent = {
            at,
            length: duration,
            type: measureRest ? 'measure' : value.type,
            look: [
              childOf(element, 'type')?.attrs.size === 'cue' ? text('small', 1) : '',
              pitch && !measureRest && beamed ? beamMscx(element, value.type) : '',
              stem === 'none' ? text('noStem', 1) : '',
              stem === 'up' || stem === 'down' ? text('StemDirection', stem) : '',
            ].join(''),
            dots: measureRest ? 0 : value.dots,
            rest: !note,
            hidden: !note && element.attrs['print-object'] === 'no',
            measureRest,
            ...(tuplet ? { tuplet } : {}),
            tupletLook: tupletLookOf(
              inNotations('tuplet').find((each) => each.attrs.type === 'start'),
            ),
            notes: note ? [note] : [],
            ...signs,
            slurStarts,
            slurStops: slursOf('stop').map(({ attrs }) => attrs.number ?? '1'),
            slurTo: [],
            slurFrom: [],
            lyrics: childrenOf(element, 'lyric').flatMap((lyric) => {
              const words = lyricText(lyric)
              if (childOf(lyric, 'text') === undefined) return []
              const { open, hyphen } = lyricJoins(lyric)
              return [
                {
                  verse: Number(lyric.attrs.number ?? '1') - 1,
                  syllabic: syllabicOf(open, hyphen),
                  text: words,
                  italic: isItalicLyric(lyric),
                  extend: childrenOf(lyric, 'extend').some(
                    (extend) => extend.attrs.type !== 'stop',
                  ),
                },
              ]
            }),
            extendStops: childrenOf(element, 'lyric')
              .filter((lyric) =>
                childrenOf(lyric, 'extend').some((extend) => extend.attrs.type === 'stop'),
              )
              .map((lyric) => Number(lyric.attrs.number ?? '1') - 1),
            marks: pending.get(staff) ?? [],
            within: [],
            graces: pendingGraces.get(key) ?? [],
            held: new Map(),
            tieTo: new Map(),
            tieFrom: new Map(),
            bar: barIndex,
          }
          pending.delete(staff)
          pendingGraces.delete(key)
          bar.voices.set(key, [...(bar.voices.get(key) ?? []), event])
          last = event
          at = add(at, duration)
          if (less(end, at)) end = at
          break
        }
        default:
          break
      }
    }
    for (const { staff, voice, at: when, xml } of bar.later) {
      const place = placeIn(bar, barIndex, staff, voice, when)
      standAt(bar, staff, place, xml)
    }
    const full = frac(time[0], time[1])
    if (!same(end, full) && end.n > 0) bar.len = end
    bars.push(bar)
  })
  linkTies(bars)
  linkSlurs(bars)
  holdLines(bars)

  const ottavas = joinedOttavas(lines)
  standUnder(ottavas, bars)
  for (const line of [...lines.filter(({ type }) => type !== 'Ottava'), ...ottavas]) {
    const start = linePlace(bars, line, line.from)
    const end = linePlace(bars, line, line.to)
    const spanner = (...inside: string[]) => tag('Spanner', { type: line.type }, ...inside)
    standIn(bars, line.staff, end, spanner(tag('prev', {}, location(end, start))))
    standIn(bars, line.staff, start, spanner(lineMscx(line), tag('next', {}, location(start, end))))
  }
  return {
    staves,
    openingClefs: Array.from({ length: staves }, (_, staff) => openingClefs[staff] ?? 'G'),
    bars,
    transposition: opening ?? UNTRANSPOSED,
  }
}

function signsOnNote(
  note: XmlElement,
): Pick<
  MscxEvent,
  'articulations' | 'jazz' | 'breaths' | 'ornaments' | 'inTremoloPair' | 'fermata' | 'arpeggio'
> {
  const notations = childrenOf(note, 'notations')
  const inside = (name: string) =>
    notations.flatMap((holder) => childrenOf(holder, name)).flatMap(elementsOf)
  const notated = (name: string) => notations.flatMap((holder) => childrenOf(holder, name))
  const arpeggio = notated('arpeggiate')[0]?.attrs.direction
  return {
    articulations: [
      ...inside('articulations').flatMap(({ name }) =>
        ARTICULATIONS[name] ? [`${ARTICULATIONS[name]}Above`] : [],
      ),
      ...inside('technical').flatMap(({ name }) => TECHNICAL[name] ?? []),
    ],
    jazz: inside('articulations').flatMap((each) => readJazz(each) ?? []),
    breaths: inside('articulations').flatMap((each) => breathMscx(each) ?? []),
    ornaments: inside('ornaments').flatMap(ornamentsMscx),
    inTremoloPair: inside('ornaments').some(
      ({ name, attrs }) => name === 'tremolo' && (attrs.type === 'start' || attrs.type === 'stop'),
    ),
    fermata: notated('fermata').map((each) => textOf(each) || 'normal')[0],
    arpeggio:
      notated('non-arpeggiate').length > 0
        ? 3
        : notated('arpeggiate').length === 0
          ? undefined
          : arpeggio === 'up'
            ? 1
            : arpeggio === 'down'
              ? 2
              : 0,
  }
}

function ornamentsMscx(mark: XmlElement): readonly string[] {
  if (mark.name !== 'tremolo') {
    const name = ornamentMscx(mark)
    return name ? [tag('Ornament', {}, text('subtype', name))] : []
  }
  const { type } = mark.attrs
  if (type === 'stop') return []
  if (type === 'unmeasured') return [tag('TremoloSingleChord', {}, text('subtype', 'buzzroll'))]
  const strokes =
    STROKES[Math.min(STROKES.length, Math.max(1, Number(textOf(mark) || '3'))) - 1] ?? '32'
  return type === 'start'
    ? [tag('TremoloTwoChord', {}, text('subtype', `c${strokes}`))]
    : [tag('TremoloSingleChord', {}, text('subtype', `r${strokes}`))]
}

function addSigns(event: MscxEvent, signs: ReturnType<typeof signsOnNote>) {
  event.articulations = [...new Set([...event.articulations, ...signs.articulations])]
  event.jazz.push(...signs.jazz)
  event.breaths.push(...signs.breaths)
  event.ornaments.push(...signs.ornaments)
  event.inTremoloPair ||= signs.inTremoloPair
  event.fermata ??= signs.fermata
  event.arpeggio ??= signs.arpeggio
}

const MARKS_BETWEEN = VOICES - 1

const endOf = ({ at, length }: MscxEvent): Frac => add(at, length)

const eventAt = (bar: MscxBar, staff: number, voice: number, at: Frac): MscxEvent | undefined => {
  const events = bar.voices.get(`${staff}:${voice}`) ?? []
  return (
    events.find((event) => same(event.at, at)) ??
    events.find((event) => !less(at, event.at) && !less(endOf(event), at))
  )
}

function placeIn(bar: MscxBar, index: number, staff: number, voice: number, at: Frac): Place {
  const own = eventAt(bar, staff, voice, at)
  const onFirst = bar.voices.get(`${staff}:0`)?.some((event) => same(event.at, at))
  return { bar: index, at, staff, voice: own ? voice : onFirst ? 0 : MARKS_BETWEEN }
}

function standAt(bar: MscxBar, staff: number, { voice = 0, at }: Place, xml: string) {
  const event = eventAt(bar, staff, voice, at)
  if (!event) bar.timed.set(staff, [...(bar.timed.get(staff) ?? []), { at, xml }])
  else if (same(event.at, at)) event.marks.push(xml)
  else event.within.push({ at, xml })
}

function standIn(bars: readonly MscxBar[], staff: number, place: Place, xml: string) {
  const bar = bars[place.bar]
  if (bar) standAt(bar, staff, place, xml)
}

function linePlace(bars: readonly MscxBar[], { staff, voice }: Line, { bar, at }: Place): Place {
  const length = bars[bar]?.len ?? frac(...timeAt(bars, bar))
  const next = bars[bar + 1]
  const [here, after] = [bars[bar], less(at, length) ? undefined : next]
  if (after && (eventAt(after, staff, voice, ZERO) || !here || !eventAt(here, staff, voice, at)))
    return placeIn(after, bar + 1, staff, voice, ZERO)
  return here ? placeIn(here, bar, staff, voice, at) : { bar, at, staff, voice }
}

const isBefore = (one: Place, other: Place): boolean =>
  one.bar < other.bar || (one.bar === other.bar && less(one.at, other.at))

const joinedOttavas = (lines: readonly Line[]): readonly Line[] =>
  lines
    .filter(({ type }) => type === 'Ottava')
    .toSorted((a, b) => (isBefore(a.from, b.from) ? -1 : isBefore(b.from, a.from) ? 1 : 0))
    .reduce<readonly Line[]>((joined, line) => {
      const over = joined.find(
        (each) =>
          each.staff === line.staff && each.shift === line.shift && isBefore(line.from, each.to),
      )
      if (!over) return [...joined, line]
      if (!isBefore(over.to, line.to)) return joined
      return joined.map((each) => (each === over ? { ...over, to: line.to } : each))
    }, [])

function standUnder(ottavas: readonly Line[], bars: readonly MscxBar[]) {
  for (const { staff, event } of placedEvents(bars)) {
    const line = ottavas.find(
      (each) => each.staff === staff && !isBefore(event, each.from) && isBefore(event, each.to),
    )
    if (!line) continue
    const drawn = <P extends SpelledPitch>(note: P): P => ({
      ...note,
      pitch: note.pitch - (line.shift ?? 0),
    })
    event.notes = event.notes.map(drawn)
    for (const grace of event.graces) grace.notes = grace.notes.map(drawn)
  }
}

function lineMscx(line: Line): string {
  switch (line.type) {
    case 'HairPin':
      return tag(
        'HairPin',
        {},
        text('subtype', line.kind),
        line.niente ? text('hairpinCircledTip', 1) : '',
        line.words ? text('beginText', line.words) : '',
        line.hidden ? text('visible', 0) : '',
      )
    case 'Ottava':
      return tag('Ottava', {}, text('subtype', ottavaName(line.shift ?? 0)))
    case 'TextLine':
      return tag(
        'TextLine',
        {},
        text('beginHookType', line.kind),
        text('endHookType', line.hook ?? line.kind),
        line.words ? text(line.wordsAtEnd ? 'endText' : 'beginText', line.words) : '',
        line.thick ? text('lineWidth', THICK_LINE) : '',
        line.style === 'dashed' || line.style === 'dotted' ? text('lineStyle', line.style) : '',
      )
    case 'Pedal':
      return tag('Pedal', {}, text('beginHookType', 1), text('endHookType', 1))
  }
}

const ottavaName = (shift: number): string =>
  Object.entries(OTTAVAS).find(([, semitones]) => semitones === shift)?.[0] ?? '8va'

const isAfter = (later: MscxEvent, event: MscxEvent): boolean => isBefore(event, later)

function linkTies(bars: readonly MscxBar[]) {
  const keys = [...new Set(bars.flatMap((bar) => [...bar.voices.keys()]))]
  const voiceOf = (key: string) => Number(key.split(':')[1])
  const staves = new Set(keys.map((key) => key.split(':')[0]))
  for (const staff of staves) {
    const voices = keys
      .filter((key) => key.split(':')[0] === staff)
      .map((key) => ({
        voice: voiceOf(key),
        events: bars.flatMap((bar) => bar.voices.get(key) ?? []),
      }))
    const stopAt = (later: MscxEvent, pitch: number) =>
      later.notes.findIndex(
        (other, index) => other.pitch === pitch && other.tieStop && !later.tieFrom.has(index),
      )
    for (const { voice, events } of voices)
      events.forEach((event, index) => {
        const next = events.slice(index + 1).find((later) => !later.rest)
        if (next && event.notes[0]?.glide) {
          event.glideTo = { bar: next.bar, at: next.at, voice }
          next.glideFrom = { bar: event.bar, at: event.at, voice }
        }
        event.notes.forEach((note, noteIndex) => {
          if (!note.tieStart) return
          const across = voices
            .filter((other) => other.voice !== voice)
            .flatMap((other) =>
              other.events
                .filter((later) => !later.rest && isAfter(later, event))
                .slice(0, 1)
                .map((later) => ({ voice: other.voice, later })),
            )
          const found = [...(next ? [{ voice, later: next }] : []), ...across].find(
            ({ later }) => stopAt(later, note.pitch) >= 0,
          )
          if (!found) return
          const target = stopAt(found.later, note.pitch)
          event.tieTo.set(noteIndex, {
            bar: found.later.bar,
            at: found.later.at,
            voice: found.voice,
          })
          found.later.tieFrom.set(target, { bar: event.bar, at: event.at, voice })
        })
      })
  }
  linkFarTies(bars)
}

function linkFarTies(bars: readonly MscxBar[]) {
  const placed = placedEvents(bars)
  for (const from of placed)
    from.event.notes.forEach((note, index) => {
      if (!note.tieStart || from.event.tieTo.has(index)) return
      const stopIn = ({ event }: PlacedEvent) =>
        event.notes.findIndex(
          (other, at) => other.pitch === note.pitch && other.tieStop && !event.tieFrom.has(at),
        )
      const later = placed.filter((to) => isAfter(to.event, from.event) && stopIn(to) >= 0)
      const to = later.find(({ staff }) => staff === from.staff) ?? later[0]
      if (!to) {
        note.tieStart = false
        return
      }
      from.event.tieTo.set(index, eventPlace(to))
      to.event.tieFrom.set(stopIn(to), eventPlace(from))
    })
  for (const to of placed)
    to.event.graces.forEach((grace, at) => {
      for (const note of grace.notes) {
        const target = to.event.notes.findIndex(
          (other, index) =>
            note.tieStart &&
            other.pitch === note.pitch &&
            other.tieStop &&
            !to.event.tieFrom.has(index),
        )
        if (target < 0) continue
        note.tieTo = eventPlace(to)
        to.event.tieFrom.set(target, { ...eventPlace(to), grace: at })
      }
    })
  for (const { event } of placed)
    event.notes.forEach((note, index) => {
      if (note.tieStop && !event.tieFrom.has(index)) note.tieStop = false
    })
}

interface PlacedEvent {
  readonly staff: number
  readonly voice: number
  readonly event: MscxEvent
}

const eventPlace = ({ staff, voice, event }: PlacedEvent): Place => ({
  bar: event.bar,
  at: event.at,
  voice,
  staff,
})

const placedEvents = (bars: readonly MscxBar[]): readonly PlacedEvent[] =>
  [...new Set(bars.flatMap((bar) => [...bar.voices.keys()]))]
    .flatMap((key) => {
      const [staff, voice] = key.split(':').map(Number)
      return bars.flatMap((bar) =>
        (bar.voices.get(key) ?? []).map((event) => ({
          staff: staff ?? 0,
          voice: voice ?? 0,
          event,
        })),
      )
    })
    .toSorted((a, b) => (isAfter(a.event, b.event) ? 1 : isAfter(b.event, a.event) ? -1 : 0))

interface OpenSlur extends SlurStart {
  readonly from: PlacedEvent
  readonly grace?: number
}

function linkSlurs(bars: readonly MscxBar[]) {
  const placed = placedEvents(bars)
  const open: OpenSlur[] = []
  for (const to of placed) {
    to.event.graces.forEach(({ slurStarts }, grace) => {
      for (const start of slurStarts) open.push({ ...start, from: to, grace })
    })
    for (const number of to.event.slurStops) {
      const begun = open.filter(
        (each) =>
          each.number === number &&
          (each.from.event === to.event || isAfter(to.event, each.from.event)),
      )
      const beside = begun.filter((each) => each.from.staff === to.staff)
      const found =
        beside.findLast((each) => each.from.voice === to.voice) ?? beside.at(-1) ?? begun.at(-1)
      if (!found) continue
      open.splice(open.indexOf(found), 1)
      const { from, grace, look } = found
      const starts = grace === undefined ? from.event : from.event.graces[grace]
      starts?.slurTo.push({ ...eventPlace(to), look })
      to.event.slurFrom.push({ ...eventPlace(from), ...(grace === undefined ? {} : { grace }) })
    }
    for (const start of to.event.slurStarts) open.push({ ...start, from: to })
  }
}

function holdLines(bars: readonly MscxBar[]) {
  const keys = new Set(bars.flatMap((bar) => [...bar.voices.keys()]))

  const starts: Frac[] = []
  let start = ZERO
  for (const bar of bars) {
    starts.push(start)
    const longest = [...bar.voices.values()].flat().reduce((most, event) => {
      const end = add(event.at, event.length)
      return less(most, end) ? end : most
    }, ZERO)
    start = add(start, bar.len ?? longest)
  }
  for (const key of keys) {
    const events = bars.flatMap((bar) => bar.voices.get(key) ?? [])
    const when = (event: MscxEvent) => add(starts[event.bar] ?? ZERO, event.at)
    events.forEach((event, index) => {
      for (const lyric of event.lyrics) {
        if (!lyric.extend) continue
        let lastHeld: MscxEvent | undefined
        for (const later of events.slice(index + 1)) {
          if (later.rest || later.lyrics.some((other) => other.verse === lyric.verse)) break
          lastHeld = later
          if (later.extendStops.includes(lyric.verse)) break
        }
        if (lastHeld) event.held.set(lyric.verse, sub(when(lastHeld), when(event)))
      }
    })
  }
}

const location = (from: Place, to: Place) =>
  tag(
    'location',
    {},
    from.staff === undefined || to.staff === undefined || to.staff === from.staff
      ? ''
      : text('staves', to.staff - from.staff),
    (to.voice ?? 0) === (from.voice ?? 0)
      ? ''
      : text('voices', (to.voice ?? 0) - (from.voice ?? 0)),
    to.bar === from.bar ? '' : text('measures', to.bar - from.bar),
    same(to.at, from.at) ? '' : text('fractions', fracText(sub(to.at, from.at))),
    to.grace === undefined ? '' : text('grace', to.grace),
  )

const slurMscx = (from: Place, to: SlurEnd): string =>
  tag('Spanner', { type: 'Slur' }, tag('Slur', {}, to.look), tag('next', {}, location(from, to)))

function barMscx(
  bars: readonly MscxBar[],
  bar: MscxBar,
  index: number,
  staff: number,
  top: boolean,
): string {
  const voices = Array.from(
    { length: VOICES },
    (_, voice) => bar.voices.get(`${staff}:${voice}`) ?? [],
  )
  const timed = bar.timed.get(staff) ?? []
  const onNotes = timed.filter(({ at }) => voices[0]?.some((event) => same(event.at, at)))
  const between = timed.filter((mark) => !onNotes.includes(mark))
  const lastVoice = voices.reduce(
    (most, events, voice) =>
      events.length > 0 || (voice === MARKS_BETWEEN && between.length > 0) ? voice : most,
    0,
  )
  const length = bar.len ?? frac(...timeAt(bars, index))
  const bodies = voices.slice(0, lastVoice + 1).map((events, voice) => {
    const out: string[] = []
    if (voice === 0) {
      if (bar.key !== undefined)
        out.push(
          tag(
            'KeySig',
            {},
            text('concertKey', bar.key),
            bar.shownKey === undefined || bar.shownKey === bar.key
              ? ''
              : text('actualKey', bar.shownKey),
            bar.mode ? text('mode', bar.mode) : '',
          ),
        )
      if (bar.time)
        out.push(
          tag(
            'TimeSig',
            {},
            bar.symbol ? text('subtype', bar.symbol === 'common' ? 1 : 2) : '',
            text('sigN', bar.time[0]),
            text('sigD', bar.time[1]),
            bar.printedBeats ? text('textN', bar.printedBeats) : '',
            bar.beamGroups ? beamGroupsMscx(bar.beamGroups, bar.time[1]) : '',
          ),
        )
      if (top) out.push(...bar.signs)
      if (top && bar.ending)
        out.push(
          tag(
            'Spanner',
            { type: 'Volta' },
            tag(
              'Volta',
              {},
              text('endHookType', bar.ending.closed ? 1 : 0),
              text('beginText', bar.ending.label),
              text('endings', bar.ending.numbers),
            ),
            tag('next', {}, tag('location', {}, text('measures', bar.ending.bars))),
          ),
        )
      const ended = top ? endingEndingAt(bars, index) : undefined
      if (ended !== undefined)
        out.push(
          tag(
            'Spanner',
            { type: 'Volta' },
            tag('prev', {}, tag('location', {}, text('measures', -ended))),
          ),
        )
    }
    let at = ZERO
    let open: { left: Frac } | undefined
    const clefs = voice === 0 ? [...(bar.clefs.get(staff) ?? [])] : []
    const move = (to: Frac) => {
      if (!same(at, to)) out.push(tag('location', {}, text('fractions', fracText(sub(to, at)))))
      at = to
    }
    const clefsTo = (to: Frac) => {
      while (clefs[0] && !less(to, clefs[0].at)) {
        const clef = clefs.shift()
        if (clef) {
          move(clef.at)
          out.push(
            tag(
              'Clef',
              {},
              text('concertClefType', clef.name),
              text('transposingClefType', clef.name),
              clef.hidden ? text('visible', 0) : '',
            ),
          )
        }
      }
    }
    for (const [index, event] of events.entries()) {
      clefsTo(event.at)
      const here = { bar: event.bar, at: event.at, voice, staff }
      move(event.at)
      if (voice === 0)
        out.push(...onNotes.filter((mark) => same(mark.at, event.at)).map((mark) => mark.xml))
      out.push(...event.marks)
      if (event.fermata) out.push(fermataMscx(event.fermata))
      if (event.tuplet && !open) {
        const { base, length: whole } = tupletFrom(events.slice(index), event.tuplet)
        out.push(
          tag(
            'Tuplet',
            {},
            text('normalNotes', event.tuplet.normal),
            text('actualNotes', event.tuplet.actual),
            text('baseNote', base.type),
            base.dots > 0 ? text('baseDots', base.dots) : '',
            event.tupletLook,
            tag('Number', {}, text('style', 'tuplet'), text('text', event.tuplet.actual)),
          ),
        )
        open = { left: whole }
      }
      out.push(
        ...event.graces.map((grace) =>
          tag(
            'Chord',
            {},
            grace.appoggiatura ? '<appoggiatura/>' : '<acciaccatura/>',
            text('durationType', 'eighth'),
            ...grace.slurTo.map((to) => slurMscx(here, to)),
            ...grace.notes.map((note) =>
              tag(
                'Note',
                {},
                note.tieTo
                  ? tag(
                      'Spanner',
                      { type: 'Tie' },
                      tag('Tie', {}, note.tieLook),
                      tag('next', {}, location(here, note.tieTo)),
                    )
                  : '',
                pitchMscx(note),
              ),
            ),
          ),
        ),
        eventMscx(event, voice, staff),
        ...event.breaths,
      )
      at = add(at, event.length)
      const after = at
      for (const held of event.within) {
        move(held.at)
        out.push(held.xml)
      }
      move(after)
      if (open) {
        open.left = sub(open.left, event.length)
        if (!less(ZERO, open.left) || !event.tuplet) {
          out.push('<endTuplet/>')
          open = undefined
        }
      }
    }
    if (open) out.push('<endTuplet/>')
    if (voice === MARKS_BETWEEN)
      for (const mark of between) {
        move(mark.at)
        out.push(mark.xml)
      }
    if (voice === 0 && events.length === 0) {
      clefsTo(ZERO)
      out.push(
        tag(
          'Rest',
          {},
          voices.some((others) => others.length > 0) ? text('visible', 0) : '',
          text('durationType', 'measure'),
          text('duration', fracText(length)),
        ),
      )
      at = length
    }
    clefsTo(length)
    if (!less(at, length)) move(length)
    if (voice === 0 && bar.fermata) out.push(fermataMscx(bar.fermata))
    if (voice === 0 && (bar.barLine || bar.fermata))
      out.push(
        tag('BarLine', {}, bar.barLine ?? text('subtype', bar.endRepeat ? 'end-repeat' : 'normal')),
      )
    return tag('voice', {}, ...out)
  })
  return tag(
    'Measure',
    { len: bar.len ? fracText(bar.len) : undefined },
    bar.breakAfter ? tag('LayoutBreak', {}, text('subtype', bar.breakAfter)) : '',
    bar.startRepeat ? '<startRepeat/>' : '',
    bar.endRepeat ? text('endRepeat', bar.endRepeat) : '',
    bar.irregular ? text('irregular', 1) : '',
    bar.noOffset === 0 ? '' : text('noOffset', bar.noOffset),
    ...bodies,
  )
}

const same = (a: Frac, b: Frac) => a.n === b.n && a.d === b.d

function endingEndingAt(bars: readonly MscxBar[], index: number): number | undefined {
  for (let start = index - 1; start >= 0; start -= 1) {
    const ending = bars[start]?.ending
    if (ending && start + ending.bars === index) return ending.bars
  }
  return undefined
}

function timeAt(bars: readonly MscxBar[], index: number): [number, number] {
  for (let at = index; at >= 0; at -= 1) {
    const time = bars[at]?.time
    if (time) return time
  }
  return [4, 4]
}

function glideOf(glides: readonly XmlElement[]): { glide?: 'solid' | 'wavy' } {
  const start = glides.find(({ attrs }) => attrs.type === 'start')
  if (!start) return {}
  return { glide: start.attrs['line-type'] === 'solid' ? 'solid' : 'wavy' }
}

function valueMscx({ type, dots, length, measureRest, inTremoloPair }: MscxEvent) {
  const value = valueLength(type)
  const drawn = inTremoloPair && value ? valueOf(mul(value, frac(2))) : undefined
  if (drawn && value) return { type: drawn.type, duration: fracText(dotted(value, dots)) }
  return { type, duration: measureRest ? fracText(length) : undefined }
}

function eventMscx(event: MscxEvent, voice: number, staff: number): string {
  const { type, duration } = valueMscx(event)
  const values = [
    event.look,
    event.dots > 0 ? text('dots', event.dots) : '',
    text('durationType', type),
    duration ? text('duration', duration) : '',
  ]
  const here = { bar: event.bar, at: event.at, voice, staff }
  const slurs = [
    ...event.slurTo.map((to) => slurMscx(here, to)),
    ...event.slurFrom.map((from) =>
      tag('Spanner', { type: 'Slur' }, tag('prev', {}, location(here, from))),
    ),
  ]
  if (event.rest)
    return tag('Rest', {}, event.hidden ? text('visible', 0) : '', ...values, ...slurs)
  return tag(
    'Chord',
    {},
    ...values,
    ...event.lyrics.map((lyric) =>
      tag(
        'Lyrics',
        {},
        lyric.verse > 0 ? text('no', lyric.verse) : '',
        lyric.syllabic === 'single' ? '' : text('syllabic', lyric.syllabic),
        event.held.has(lyric.verse)
          ? text('ticks_f', fracText(event.held.get(lyric.verse) ?? ZERO))
          : '',
        lyric.italic ? tag('text', {}, text('i', lyric.text)) : text('text', lyric.text),
      ),
    ),
    ...slurs,
    ...event.articulations.map((name) => tag('Articulation', {}, text('subtype', name))),
    event.arpeggio === undefined ? '' : tag('Arpeggio', {}, text('subtype', event.arpeggio)),
    ...event.ornaments,
    ...event.notes.map((note, index) => {
      const to = event.tieTo.get(index)
      const from = event.tieFrom.get(index)
      return tag(
        'Note',
        {},
        to
          ? tag(
              'Spanner',
              { type: 'Tie' },
              tag('Tie', {}, note.tieLook),
              tag('next', {}, location(here, to)),
            )
          : '',
        from ? tag('Spanner', { type: 'Tie' }, tag('prev', {}, location(here, from))) : '',
        note.letRing ? '<LaissezVib/>' : '',
        index === 0 && event.glideTo
          ? tag(
              'Spanner',
              { type: 'Glissando' },
              tag('Glissando', {}, text('subtype', note.glide === 'wavy' ? 1 : 0)),
              tag('next', {}, location(here, event.glideTo)),
            )
          : '',
        index === 0 && event.glideFrom
          ? tag('Spanner', { type: 'Glissando' }, tag('prev', {}, location(here, event.glideFrom)))
          : '',
        note.look,
        note.bracketed
          ? tag(
              'Accidental',
              {},
              text('bracket', note.bracketed.brackets),
              text('role', 1),
              text('subtype', note.bracketed.subtype),
            )
          : '',
        note.finger ? tag('Fingering', {}, text('text', note.finger)) : '',
        pitchMscx(note),
      )
    }),
    ...event.jazz.map(jazzMscx),
  )
}
