import {
  DYNAMICS,
  OCTAVE_LINES,
  BRACKET_LINES,
  type Articulation,
  type Expression,
  type GraceNote,
  type Hairpin,
  type NoteMarks,
  type BracketLine,
  type Ornament,
  type TupletRatio,
  numeralText,
  parseNumeral,
  readNashville,
  NOTEHEADS,
  INKS,
  DYNAMIC_QUALIFIERS,
  TEMPO_QUALIFIERS,
  readTempoEquation,
  tempoEquationCode,
  FERMATA_HOLDS,
  TRILL_ACCIDENTALS,
  FINAL_SPEEDS,
  NOTE_LEVELS,
  MARK_SIZES,
  FINGERS,
  type SwingMark,
  TREMOLO_STROKES,
  PLAY_PASSES,
  type PlayPass,
  TEMPO_WORDS,
  isMicrotone,
} from '@/shared/lib/music'
import { isTupletRatio } from '@/shared/lib/notation'
import { pitchText } from './music'
import { readPitch } from './note-text'

const ARTICULATION_WORDS: Readonly<Record<Articulation, string>> = {
  accent: 'acc',
  staccato: 'stacc',
  staccatissimo: 'staccatiss',
  tenuto: 'ten',
  portato: 'port',
  marcato: 'marc',
  stress: 'stress',
  unstress: 'unstress',
  fermata: 'ferm',
  'fermata-short': 'sferm',
  'fermata-long': 'lferm',
  'fermata-very-short': 'vsferm',
  'fermata-very-long': 'vlferm',
  'fermata-short-henze': 'hsferm',
  'fermata-long-henze': 'hlferm',
  curlew: 'curlew',
  upbow: 'upbow',
  downbow: 'dnbow',
  stopped: 'stopped',
  open: 'open',
  scoop: 'scoop',
  plop: 'plop',
  doit: 'doit',
  fall: 'fall',
  breath: 'breath',
  'breath-tick': 'breathtick',
  'breath-upbow': 'breathup',
  'breath-salzedo': 'breathsalz',
  caesura: 'caes',
  'caesura-thick': 'caes!',
  'caesura-short': 'caes,',
  'caesura-curved': 'caes(',
  'caesura-stroke': 'caes/',
}
const ORNAMENT_WORDS: Readonly<Record<Ornament, string>> = {
  trill: 'tr',
  mordent: 'mord',
  'long-mordent': 'longmord',
  'lower-mordent': 'lmord',
  turn: 'turn',
  'inverted-turn': 'iturn',
  'slashed-turn': 'sturn',
  haydn: 'haydn',
  'tremolo-1': 'trem1',
  'tremolo-2': 'trem2',
  'tremolo-3': 'trem3',
  'tremolo-4': 'trem4',
  'tremolo-5': 'trem5',
  'buzz-roll': 'buzz',
}
const HAIRPIN_WORDS: Readonly<Record<Hairpin, string>> = {
  cresc: 'cresc',
  dim: 'dim',
  end: '/hairpin',
}
const EXPRESSION_WORDS: Readonly<Record<Expression, string>> = {
  dolce: 'dolce',
  cantabile: 'cantabile',
  espressivo: 'espress',
  leggiero: 'leggiero',
  agitato: 'agitato',
  animato: 'animato',
  'con-brio': 'conbrio',
  'con-fuoco': 'confuoco',
  'con-moto': 'conmoto',
  'con-amore': 'conamore',
  doloroso: 'doloroso',
  energico: 'energico',
  grazioso: 'grazioso',
  maestoso: 'maestoso',
  risoluto: 'risoluto',
  scherzando: 'scherzando',
  sostenuto: 'sost',
  tranquillo: 'tranquillo',
  giocoso: 'giocoso',
  appassionato: 'appassionato',
  misterioso: 'misterioso',
  allargando: 'allarg',
  calando: 'calando',
  morendo: 'morendo',
  smorzando: 'smorz',
  rit: 'rit',
  rall: 'rall',
  accel: 'accel',
  'poco-rit': 'pocorit',
  'molto-rit': 'moltorit',
  'poco-accel': 'pocoaccel',
  'molto-accel': 'moltoaccel',
  'a-tempo': 'atempo',
  'tempo-primo': 'tprimo',
  riten: 'riten',
  stringendo: 'string',
  lentando: 'lentando',
  precipitando: 'precip',
  lento: 'lento',
  mosso: 'mosso',
  movimento: 'movimento',
  stretto: 'stretto',
  listesso: 'listesso',
  'tempo-i': 'tempoI',
  'tempo-ii': 'tempoII',
  'tempo-secondo': 'tsecondo',
  rubato: 'rubato',
  legato: 'legato',
  simile: 'simile',
  md: 'md',
  ms: 'ms',
  lv: 'lv',
  'una-corda': 'unacorda',
  'tre-corde': 'trecorde',
  'sost-ped': 'sostped',
  ord: 'ord',
  loco: 'loco',
  'cond-2': 'cond2',
  'cond-3': 'cond3',
  'cond-4': 'cond4',
  'cond-2c': 'cond2c',
  'cond-3c': 'cond3c',
  'cond-4c': 'cond4c',
  'cond-strong': 'condstrong',
  'cond-weak': 'condweak',
  'cond-left': 'condleft',
  'cond-right': 'condright',
  'cond-unconducted': 'condunconducted',
  'fn-t': 'fnT',
  'fn-s': 'fnS',
  'fn-d': 'fnD',
  'fn-tp': 'fnTp',
  'fn-sp': 'fnSp',
  'fn-dp': 'fnDp',
  'fn-d7': 'fnD7',
  'fn-dd': 'fnDD',
}

const keysOf = <K extends string>(words: Readonly<Record<K, string>>): K[] =>
  Object.keys(words).filter((kind): kind is K => kind in words)

const ARTICULATION_BY_WORD = new Map(
  keysOf(ARTICULATION_WORDS).map((kind) => [ARTICULATION_WORDS[kind], kind] as const),
)

const GRACE = 'gr:'
const GLISS = 'gliss'
const BRACKET_WORDS: Readonly<Record<BracketLine, string>> = {
  bracket: 'bkt',
  'bracket-dashed': 'bkt-',
  'bracket-dotted': 'bkt.',
  line: 'ln',
  'line-dashed': 'ln-',
  'line-arrow': 'ln>',
  'line-dashed-arrow': 'ln->',
  'line-wavy': 'ln~',
  'trill-line': 'tr~',
}
const TWO_NOTE_TREMOLO = 'ftrem'
const TEMPO = 'tempo:'
const TEMPO_WORD = 'tw:'
const NUMERAL = 'rn:'
const NASHVILLE = 'nn:'
const TEXT = 'txt:'
const FIGURES = 'fb:'
const HEAD = 'head:'
const INK = 'ink:'
const QUALIFIER = 'dq:'
const DYNAMIC_WORDS = 'dw:'
const TEMPO_QUALIFIER = 'tq:'
const TEMPO_EQUATION = 'te:'
const HOLD = 'fhold:'
const TRILL = 'tracc:'
const FINAL = 'speed:'
const LEVEL = 'level:'
const SIZE = 'size:'
const FINGER_TO = 'fto:'
const MICROTONE = 'mt:'
const HIDE = 'hide:'
const PASS = 'pass:'
const OFFSET = 'vo:'
const SHIFT = 'ho:'
const RATIO = 'ratio:'
const RATIO_PARTS = /^([2-9]):([1-9]):(0\.5|1|2|4|8|16|32|64)$/

function readRatio(text: string): TupletRatio | null {
  const [, num, numbase, unit] = RATIO_PARTS.exec(text) ?? []
  if (num === undefined || numbase === undefined || unit === undefined) return null
  return isTupletRatio(Number(num), Number(numbase))
    ? { num: Number(num), numbase: Number(numbase), unit: Number(unit) }
    : null
}
const OFFSET_PART = /^([a-z][a-z0-9-]*)=(-?\d{1,2})$/

function readOffsets(text: string): Record<string, number> | null {
  const offsets: Record<string, number> = {}
  for (const part of text.split('+')) {
    const [, kind, by] = OFFSET_PART.exec(part) ?? []
    if (kind === undefined || by === undefined || kind in offsets || Number(by) === 0) return null
    offsets[kind] = Number(by)
  }
  return offsets
}
const HIDDEN_KIND = /^[a-z][a-z0-9-]*$/

function readPasses(text: string): PlayPass[] | null {
  const passes = PLAY_PASSES.filter((pass) => text.split('+').includes(String(pass)))
  return passes.length > 0 && passes.length === text.split('+').length ? passes : null
}

function readHidden(text: string): string[] | null {
  const kinds = text.split('+')
  return kinds.every((kind) => HIDDEN_KIND.test(kind)) && new Set(kinds).size === kinds.length
    ? kinds
    : null
}
const SWING_WORDS: Readonly<Record<SwingMark, string>> = {
  eighths: 'swing8',
  eighthsLight: 'swing8light',
  eighthsHeavy: 'swing8heavy',
  eighthsTwoToOne: 'swing8fixed2',
  eighthsThreeToOne: 'swing8fixed3',
  sixteenths: 'swing16',
  sixteenthsLight: 'swing16light',
  sixteenthsHeavy: 'swing16heavy',
  sixteenthsTwoToOne: 'swing16fixed2',
  sixteenthsThreeToOne: 'swing16fixed3',
  straight: 'straight',
}

const TEMPO_RANGE = { from: 20, to: 400 } as const

function readTempo(text: string): number | null {
  const tempo = Number(text)
  return /^\d+$/.test(text) && tempo >= TEMPO_RANGE.from && tempo <= TEMPO_RANGE.to ? tempo : null
}

function readNumeral(text: string): string | null {
  const numeral = parseNumeral(text)
  return numeral ? numeralText(numeral) : null
}

const readText = (text: string): string | null => {
  try {
    const read = decodeURIComponent(text)
    return read.trim() === '' ? null : read
  } catch {
    return null
  }
}
const APPOGGIATURA = 'app:'

function readGrace(text: string): GraceNote[] | null {
  if (text === '') return null
  const notes = text.split('+').map(readPitch)
  return notes.every((n) => n !== null) ? notes : null
}

const BEAM_WORDS = {
  join: 'beam',
  break: 'nobeam',
  start: 'beamstart',
  secondary: 'beamsec',
} as const

type MarkKey = Exclude<keyof NoteMarks, 'articulations'>
type MarkValue<K extends MarkKey> = NonNullable<NoteMarks[K]>
type Once = <K extends MarkKey>(key: K, value: MarkValue<K>) => boolean

interface MarkRow {
  readonly words: ReadonlyMap<string, (once: Once) => boolean>
  readonly prefixes: ReadonlyMap<string, (text: string, once: Once) => boolean>
  readonly write: (marks: NoteMarks) => string | false | undefined
}

const spelled = <K extends MarkKey>(
  key: K,
  words: ReadonlyArray<readonly [string, MarkValue<K>]>,
): MarkRow => ({
  words: new Map(words.map(([word, value]) => [word, (once: Once) => once(key, value)])),
  prefixes: new Map(),
  write: (marks) => words.find(([, value]) => marks[key] === value)?.[0],
})

const spelledBy = <K extends MarkKey>(
  key: K,
  words: Readonly<Record<MarkValue<K> & string, string>>,
  values: readonly (MarkValue<K> & string)[],
): MarkRow =>
  spelled(
    key,
    values.map((value) => [words[value], value] as const),
  )

const flag = (key: MarkKey, word: string): MarkRow => spelled(key, [[word, true]])

const reading = <K extends MarkKey>(
  key: K,
  readers: Readonly<Record<string, (text: string) => MarkValue<K> | null | undefined>>,
  write: (value: MarkValue<K>) => string | false,
): MarkRow => ({
  words: new Map(),
  prefixes: new Map(
    Object.entries(readers).map(([prefix, read]) => [
      prefix,
      (text: string, once: Once) => {
        const value = read(text)
        return value !== null && value !== undefined && once(key, value)
      },
    ]),
  ),
  write: (marks) => {
    const value = marks[key]
    return value ? write(value) : undefined
  },
})

const prefixed = <K extends MarkKey>(
  key: K,
  prefix: string,
  read: (text: string) => MarkValue<K> | null | undefined,
  write: (value: MarkValue<K>) => string | false = (value) => `${prefix}${String(value)}`,
): MarkRow => reading(key, { [prefix]: read }, write)

const among =
  <V>(values: readonly V[]) =>
  (text: string): V | undefined =>
    values.find((each) => String(each) === text)

const offsetsText = (prefix: string) => (offsets: Readonly<Record<string, number>>) =>
  Object.keys(offsets).length > 0 &&
  `${prefix}${Object.entries(offsets)
    .map(([kind, by]) => `${kind}=${by}`)
    .join('+')}`

const MARK_ROWS: readonly MarkRow[] = [
  spelledBy('ornament', ORNAMENT_WORDS, keysOf(ORNAMENT_WORDS)),
  spelled('arpeggio', [
    ['arp', true],
    ['arp^', 'up'],
    ['arpv', 'down'],
    ['nonarp', 'nonarp'],
  ]),
  spelled('slurStart', [
    ['(', true],
    ['(^', 'above'],
    ['(v', 'below'],
  ]),
  flag('slurEnd', ')'),
  spelled('stem', [
    ['stem^', 'up'],
    ['stemv', 'down'],
  ]),
  spelledBy('beam', BEAM_WORDS, keysOf(BEAM_WORDS)),
  prefixed('head', HEAD, among(NOTEHEADS)),
  prefixed('ink', INK, among(INKS)),
  prefixed('dynamicQualifier', QUALIFIER, among(DYNAMIC_QUALIFIERS)),
  prefixed(
    'dynamicWords',
    DYNAMIC_WORDS,
    readText,
    (words) => `${DYNAMIC_WORDS}${encodeURIComponent(words)}`,
  ),
  prefixed('tempoQualifier', TEMPO_QUALIFIER, among(TEMPO_QUALIFIERS)),
  prefixed(
    'tempoEquation',
    TEMPO_EQUATION,
    readTempoEquation,
    (equation) => `${TEMPO_EQUATION}${tempoEquationCode(equation)}`,
  ),
  prefixed('fermataHold', HOLD, among(FERMATA_HOLDS)),
  prefixed('trillAccidental', TRILL, among(TRILL_ACCIDENTALS)),
  flag('trillUpper', 'trupper'),
  flag('tempoApprox', 'tapprox'),
  flag('hairpinWords', 'hpwords'),
  flag('tupletNoNumber', 'tupnonum'),
  flag('dynamicEditorial', 'dyned'),
  flag('dynamicLinked', 'dynlk'),
  flag('beamCentred', 'bmc'),
  flag('beamletLeft', 'bll'),
  flag('beamletRight', 'blr'),
  flag('tupletNoBracket', 'tupnobr'),
  flag('pocoAPoco', 'hppoco'),
  flag('hairpinPoco', 'hpless'),
  flag('hairpinMolto', 'hpmore'),
  flag('tempoTextOnly', 'tword'),
  prefixed('finalSpeed', FINAL, among(FINAL_SPEEDS)),
  prefixed('level', LEVEL, among(NOTE_LEVELS)),
  prefixed('markSize', SIZE, among(MARK_SIZES)),
  prefixed('fingerTo', FINGER_TO, among(FINGERS)),
  spelled('quarter', [
    ['qtr^', 1],
    ['qtrv', -1],
  ]),
  prefixed('microtone', MICROTONE, (text) => (isMicrotone(text) ? text : null)),
  flag('natural', 'nat'),
  flag('cue', 'cue'),
  flag('mute', 'mute'),
  spelled('slash', [
    ['slash', 'beat'],
    ['rslash', 'rhythm'],
  ]),
  flag('laissezVibrer', 'lvtie'),
  flag('forced', 'forced'),
  flag('noStem', 'nostem'),
  flag('noHead', 'nohead'),
  flag('slurDashed', 'slurdash'),
  flag('tieDashed', 'tiedash'),
  flag('niente', 'niente'),
  flag('fingerCautionary', 'fcaut'),
  flag('noAccid', 'noaccid'),
  flag('uncautioned', 'unc'),
  flag('featherAccel', 'facc'),
  flag('featherRit', 'frit'),
  flag('tieIn', 'tiein'),
  spelled('articSide', [
    ['art^', 'above'],
    ['artv', 'below'],
  ]),
  spelled('tieSide', [
    ['tie^', 'above'],
    ['tiev', 'below'],
  ]),
  spelled('tupletSide', [
    ['tup^', 'above'],
    ['tupv', 'below'],
  ]),
  prefixed(
    'ratio',
    RATIO,
    readRatio,
    (ratio) => `${RATIO}${ratio.num}:${ratio.numbase}:${ratio.unit}`,
  ),
  spelled(
    'octave',
    OCTAVE_LINES.map((line) => [line, line] as const),
  ),
  spelledBy('bracket', BRACKET_WORDS, BRACKET_LINES),
  flag('glissando', GLISS),
  spelled(
    'twoNoteTremolo',
    TREMOLO_STROKES.map((strokes) => [`${TWO_NOTE_TREMOLO}${strokes}`, strokes] as const),
  ),
  spelled(
    'dynamic',
    DYNAMICS.map((dynamic) => [dynamic, dynamic] as const),
  ),
  spelledBy('hairpin', HAIRPIN_WORDS, keysOf(HAIRPIN_WORDS)),
  spelledBy('expression', EXPRESSION_WORDS, keysOf(EXPRESSION_WORDS)),
  reading(
    'grace',
    {
      [GRACE]: readGrace,
      [APPOGGIATURA]: (text) =>
        readGrace(text)?.map((grace) => ({ ...grace, appoggiatura: true as const })),
    },
    (grace) => (grace[0]?.appoggiatura ? APPOGGIATURA : GRACE) + grace.map(pitchText).join('+'),
  ),
  prefixed('tempo', TEMPO, readTempo),
  prefixed('tempoWord', TEMPO_WORD, among(TEMPO_WORDS)),
  spelledBy('swing', SWING_WORDS, keysOf(SWING_WORDS)),
  prefixed('numeral', NUMERAL, readNumeral),
  prefixed('nashville', NASHVILLE, readNashville),
  prefixed('text', TEXT, readText, (text) => `${TEXT}${encodeURIComponent(text)}`),
  flag('textBox', 'boxed'),
  flag('textBold', 'tbold'),
  flag('textItalic', 'titalic'),
  flag('textErase', 'terase'),
  flag('textBelow', 'tbelow'),
  flag('textUnderline', 'tunder'),
  flag('textStrike', 'tstrike'),
  flag('textSystem', 'systext'),
  prefixed('figures', FIGURES, readText, (figures) => `${FIGURES}${encodeURIComponent(figures)}`),
  prefixed(
    'hidden',
    HIDE,
    readHidden,
    (hidden) => hidden.length > 0 && `${HIDE}${hidden.join('+')}`,
  ),
  prefixed('passes', PASS, readPasses, (passes) => `${PASS}${passes.join('+')}`),
  prefixed('offsets', OFFSET, readOffsets, offsetsText(OFFSET)),
  prefixed('shifts', SHIFT, readOffsets, offsetsText(SHIFT)),
]

const WORD_READS = new Map(MARK_ROWS.flatMap((row) => [...row.words]))
const PREFIX_READS = MARK_ROWS.flatMap((row) => [...row.prefixes])

function readWord(word: string, once: Once): boolean {
  const spelledRead = WORD_READS.get(word)
  if (spelledRead) return spelledRead(once)
  const found = PREFIX_READS.find(([prefix]) => word.startsWith(prefix))
  return found !== undefined && found[1](word.slice(found[0].length), once)
}

export function readMarks(text: string): NoteMarks | null {
  const words = text.split(',').map((word) => word.trim())
  if (words.some((word) => word === '')) return null
  const articulations: Articulation[] = []
  const marks: {
    -readonly [K in keyof NoteMarks]: NoteMarks[K]
  } = {}
  const once: Once = (key, value) => {
    if (marks[key] !== undefined) return false
    marks[key] = value
    return true
  }
  for (const word of words) {
    const articulation = ARTICULATION_BY_WORD.get(word)
    if (articulation && articulations.includes(articulation)) return null
    if (articulation) articulations.push(articulation)
    else if (!readWord(word, once)) return null
  }
  return articulations.length > 0 ? { articulations, ...marks } : marks
}

export function writeMarks(marks: NoteMarks): string {
  return [
    ...(marks.articulations ?? []).map((articulation) => ARTICULATION_WORDS[articulation]),
    ...MARK_ROWS.map((row) => row.write(marks)),
  ]
    .filter((word): word is string => typeof word === 'string')
    .join(',')
}
