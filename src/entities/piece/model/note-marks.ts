import {
  UPRIGHT_LINES,
  isNoteVelocity,
  DYNAMICS,
  OCTAVE_LINES,
  BRACKET_LINES,
  type Articulation,
  type Expression,
  type GraceNote,
  type NoteMarks,
  type BracketLine,
  type TupletRatio,
  type TextRun,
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
  isMicrotone,
  EXPRESSIONS,
  expressionCode,
  type Offset,
  type PartOffsets,
  ORNAMENTS,
  isBaroque,
  type PlainOrnament,
  fingersIn,
  type Tick,
} from '@piano/music'
import { isCharacterId, isParagraphId, isTupletRatio } from '@piano/music/notation'
import { beatsText, readBeats, ticksIn } from './beats'
import { pitchText, readPitch } from './note-text'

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
  'doit-short': 'doit-short',
  doit: 'doit',
  'doit-long': 'doit-long',
  'fall-short': 'fall-short',
  fall: 'fall',
  'fall-long': 'fall-long',
  'scoop-wavy': 'scoop-wavy',
  'scoop-straight': 'scoop-straight',
  'plop-wavy': 'plop-wavy',
  'plop-straight': 'plop-straight',
  'doit-wavy': 'doit-wavy',
  'doit-straight': 'doit-straight',
  'fall-wavy': 'fall-wavy',
  'fall-straight': 'fall-straight',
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
const ORNAMENT_WORDS: Readonly<Record<PlainOrnament, string>> = {
  trill: 'tr',
  mordent: 'mord',
  'long-mordent': 'longmord',
  'lower-mordent': 'lmord',
  turn: 'turn',
  'inverted-turn': 'iturn',
  'delayed-turn': 'dturn',
  'delayed-inverted-turn': 'diturn',
  'slashed-turn': 'sturn',
  haydn: 'haydn',
  schleifer: 'schleif',
  'tremolo-1': 'trem1',
  'tremolo-2': 'trem2',
  'tremolo-3': 'trem3',
  'tremolo-4': 'trem4',
  'tremolo-5': 'trem5',
  'buzz-roll': 'buzz',
}
const EXPRESSION_WORDS: Readonly<Record<Expression, string>> = Object.fromEntries(
  EXPRESSIONS.map((expression) => [expression, expressionCode(expression)]),
)

const keysOf = <K extends string>(words: Readonly<Record<K, string>>): K[] =>
  Object.keys(words).filter((kind): kind is K => kind in words)

const ARTICULATION_BY_WORD = new Map(
  keysOf(ARTICULATION_WORDS).map((kind) => [ARTICULATION_WORDS[kind], kind] as const),
)

const GRACE = 'gr:'
const UPRIGHT = 'up:'
const BRACKET_WORDS: Readonly<Record<BracketLine, string>> = {
  bracket: 'bkt',
  'bracket-dashed': 'bkt-',
  'bracket-dotted': 'bkt.',
  'bracket-start': 'bkt<',
  'bracket-end': 'bkt>',
  line: 'ln',
  'line-dashed': 'ln-',
  'line-arrow': 'ln>',
  'line-dashed-arrow': 'ln->',
  'line-wavy': 'ln~',
  'line-thick': 'lnthick',
  'line-widening': 'lnwiden',
  'line-narrowing': 'lnnarrow',
  'trill-line': 'tr~',
}
const LINE_WORDS = 'lnw:'
const TWO_NOTE_TREMOLO = 'ftrem'
const NUMERAL = 'rn:'
const NASHVILLE = 'nn:'
const TEXT = 'txt:'
const PARAGRAPH = 'tpara:'
const CHARACTER = 'tchar:'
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
const FINGER_TO_AFTER = 'ftoat:'
const FINGER_RUN = 'frun:'
const FINGER_OTHER = 'falt:'
const MICROTONE = 'mt:'
const HIDE = 'hide:'
const ANSWER = 'ans:'
const PASS = 'pass:'
const VELOCITY = 'vel:'

const readAfter = (text: string): Tick | null => {
  const beats = readBeats(text)
  return beats === null ? null : ticksIn(beats)
}

const readVelocity = (text: string): number | null =>
  /^\d{1,3}$/.test(text) && isNoteVelocity(Number(text)) ? Number(text) : null
const OFFSET = 'off:'
const RATIO = 'ratio:'
const RATIO_PARTS = /^(\d{1,3}):(\d{1,3}):(0\.5|1|2|4|8|16|32|64|128)$/

function readRatio(text: string): TupletRatio | null {
  const [, num, numbase, unit] = RATIO_PARTS.exec(text) ?? []
  if (num === undefined || numbase === undefined || unit === undefined) return null
  return isTupletRatio(Number(num), Number(numbase))
    ? { num: Number(num), numbase: Number(numbase), unit: Number(unit) }
    : null
}
const OFFSET_PART =
  /^([a-zA-Z][a-zA-Z0-9-]*)=(-?\d{1,2}(?:\.(?:25|5|75))?);(-?\d{1,2}(?:\.(?:25|5|75))?)$/

function readOffset(text: string): Record<string, Offset> | null {
  const offset: Record<string, Offset> = {}
  for (const part of text.split('+')) {
    const [, kind, x, y] = OFFSET_PART.exec(part) ?? []
    if (kind === undefined || x === undefined || y === undefined || kind in offset) return null
    if (Number(x) === 0 && Number(y) === 0) return null
    offset[kind] = { x: Number(x), y: Number(y) }
  }
  return offset
}
const MARK_KIND = /^[a-z][a-z0-9-]*$/

function readPasses(text: string): PlayPass[] | null {
  const passes = PLAY_PASSES.filter((pass) => text.split('+').includes(String(pass)))
  return passes.length > 0 && passes.length === text.split('+').length ? passes : null
}

function readKinds(text: string): string[] | null {
  const kinds = text.split('+')
  return kinds.every((kind) => MARK_KIND.test(kind)) && new Set(kinds).size === kinds.length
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

function readNumeral(text: string): string | null {
  const numeral = parseNumeral(text)
  return numeral ? numeralText(numeral) : null
}

const RUN = /^([a-z0-9.-]+)(?:@(\d{1,4})-(\d{1,4}))?$/

function readRuns(text: string): TextRun[] | null {
  const runs = text.split('+').map((part): TextRun | null => {
    const [, style, from, to] = RUN.exec(part) ?? []
    if (!isCharacterId(style)) return null
    if (from === undefined || to === undefined) return { style }
    return Number(from) < Number(to) ? { style, from: Number(from), to: Number(to) } : null
  })
  return runs.every((run) => run !== null) && runs.length > 0 ? runs : null
}

const runsText = (runs: readonly TextRun[]): string =>
  `${CHARACTER}${runs
    .map((run) =>
      run.from === undefined || run.to === undefined
        ? run.style
        : `${run.style}@${run.from}-${run.to}`,
    )
    .join('+')}`

const readParagraph = (text: string): string | null => (isParagraphId(text) ? text : null)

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

const offsetText = (offset: PartOffsets): string | false => {
  const parts = Object.entries(offset).flatMap(([kind, at]) =>
    at && (at.x !== 0 || at.y !== 0) ? [`${kind}=${at.x};${at.y}`] : [],
  )
  return parts.length > 0 && `${OFFSET}${parts.join('+')}`
}

const MARK_ROWS: readonly MarkRow[] = [
  spelled(
    'ornament',
    ORNAMENTS.map(
      (ornament) => [isBaroque(ornament) ? ornament : ORNAMENT_WORDS[ornament], ornament] as const,
    ),
  ),
  spelled('arpeggio', [
    ['arp', true],
    ['arp^', 'up'],
    ['arpv', 'down'],
    ['arp(', 'curved'],
    ['nonarp', 'nonarp'],
  ]),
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
  flag('tupletNoNumber', 'tupnonum'),
  flag('dynamicEditorial', 'dyned'),
  flag('dynamicWordsFirst', 'dynwf'),
  flag('dynamicLinked', 'dynlk'),
  flag('dynamicVoice', 'dynv'),
  flag('beamCentred', 'bmc'),
  spelled('beamlet', [
    ['bll', 'left'],
    ['blr', 'right'],
  ]),
  flag('tupletNoBracket', 'tupnobr'),
  prefixed('finalSpeed', FINAL, among(FINAL_SPEEDS)),
  prefixed('level', LEVEL, among(NOTE_LEVELS)),
  prefixed('markSize', SIZE, among(MARK_SIZES)),
  prefixed('fingerTo', FINGER_TO, among(FINGERS)),
  prefixed(
    'fingerToAfter',
    FINGER_TO_AFTER,
    readAfter,
    (after) => `${FINGER_TO_AFTER}${beatsText(after)}`,
  ),
  prefixed(
    'fingerRun',
    FINGER_RUN,
    (text) => (/^[1-5]+$/.test(text) ? fingersIn(text) : null),
    (run) => `${FINGER_RUN}${run.join('')}`,
  ),
  prefixed('fingerOther', FINGER_OTHER, among(FINGERS)),
  flag('fingerEditorial', 'fed'),
  spelled('fingerLook', [
    ['fring', 'ring'],
    ['funder', 'underline'],
  ]),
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
  flag('tieDashed', 'tiedash'),
  flag('fingerCautionary', 'fcaut'),
  flag('noAccid', 'noaccid'),
  flag('uncautioned', 'unc'),
  spelled('feather', [
    ['facc', 'accel'],
    ['frit', 'rit'],
  ]),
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
  prefixed(
    'lineWords',
    LINE_WORDS,
    readText,
    (words) => `${LINE_WORDS}${encodeURIComponent(words)}`,
  ),
  spelled('lineWordsAt', [
    ['lnw-middle', 'middle'],
    ['lnw-end', 'end'],
  ]),
  prefixed('upright', UPRIGHT, among(UPRIGHT_LINES)),
  spelled('glissando', [
    ['gliss', 'straight'],
    ['gliss~', 'wavy'],
  ]),
  spelled(
    'twoNoteTremolo',
    TREMOLO_STROKES.map((strokes) => [`${TWO_NOTE_TREMOLO}${strokes}`, strokes] as const),
  ),
  spelled(
    'dynamic',
    DYNAMICS.map((dynamic) => [dynamic, dynamic] as const),
  ),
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
  spelledBy('swing', SWING_WORDS, keysOf(SWING_WORDS)),
  prefixed('numeral', NUMERAL, readNumeral),
  prefixed(
    'nashville',
    NASHVILLE,
    (text) => readNashville(readText(text) ?? ''),
    (number) => `${NASHVILLE}${number.replaceAll(',', '%2C')}`,
  ),
  prefixed('text', TEXT, readText, (text) => `${TEXT}${encodeURIComponent(text)}`),
  prefixed('textStyle', PARAGRAPH, readParagraph),
  prefixed('textRuns', CHARACTER, readRuns, runsText),
  flag('textBox', 'boxed'),
  flag('textErase', 'terase'),
  flag('textBelow', 'tbelow'),
  flag('textSystem', 'systext'),
  prefixed('figures', FIGURES, readText, (figures) => `${FIGURES}${encodeURIComponent(figures)}`),
  prefixed(
    'hidden',
    HIDE,
    readKinds,
    (hidden) => hidden.length > 0 && `${HIDE}${hidden.join('+')}`,
  ),
  prefixed(
    'answers',
    ANSWER,
    readKinds,
    (answers) => answers.length > 0 && `${ANSWER}${answers.join('+')}`,
  ),
  prefixed('passes', PASS, readPasses, (passes) => `${PASS}${passes.join('+')}`),
  prefixed('velocity', VELOCITY, readVelocity),
  prefixed('offset', OFFSET, readOffset, offsetText),
]

const WORD_READS = new Map(MARK_ROWS.flatMap((row) => [...row.words]))
const PREFIX_READS = MARK_ROWS.flatMap((row) => [...row.prefixes])

function readWord(word: string, once: Once): boolean {
  const spelledRead = WORD_READS.get(word)
  if (spelledRead) return spelledRead(once)
  const found = PREFIX_READS.find(([prefix]) => word.startsWith(prefix))
  return found !== undefined && found[1](word.slice(found[0].length), once)
}

const SHORT_CAESURA = ARTICULATION_WORDS['caesura-short']

function markWords(text: string): readonly string[] {
  const words: string[] = []
  for (const word of text.split(',').map((each) => each.trim()))
    if (word === '' && `${words.at(-1)},` === SHORT_CAESURA) words.splice(-1, 1, SHORT_CAESURA)
    else words.push(word)
  return words
}

export function readMarks(text: string): NoteMarks | null {
  const words = markWords(text)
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
