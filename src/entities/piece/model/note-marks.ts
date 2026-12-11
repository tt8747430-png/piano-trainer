import {
  DYNAMICS,
  OCTAVE_LINES,
  BRACKET_LINES,
  type Articulation,
  type Dynamic,
  type Expression,
  type GraceNote,
  type Hairpin,
  type NoteMarks,
  type OctaveLine,
  type BracketLine,
  type Ornament,
  type TupletRatio,
  numeralText,
  parseNumeral,
  readNashville,
  NOTEHEADS,
  INKS,
  DYNAMIC_QUALIFIERS,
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
  fermata: 'ferm',
  'fermata-short': 'sferm',
  'fermata-long': 'lferm',
  upbow: 'upbow',
  downbow: 'dnbow',
  stopped: 'stopped',
  open: 'open',
  scoop: 'scoop',
  plop: 'plop',
  doit: 'doit',
  fall: 'fall',
  breath: 'breath',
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
const OCTAVE_WORDS: readonly OctaveLine[] = OCTAVE_LINES
const DYNAMIC_WORDS: readonly Dynamic[] = DYNAMICS

const lookup = <K extends string>(words: Readonly<Record<K, string>>) => {
  const isKind = (kind: string): kind is K => kind in words
  return new Map(
    Object.keys(words)
      .filter(isKind)
      .map((kind): [string, K] => [words[kind], kind]),
  )
}
const ARTICULATION_BY_WORD = lookup(ARTICULATION_WORDS)
const ORNAMENT_BY_WORD = lookup(ORNAMENT_WORDS)
const HAIRPIN_BY_WORD = lookup(HAIRPIN_WORDS)
const EXPRESSION_BY_WORD = lookup(EXPRESSION_WORDS)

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
const BRACKET_BY_WORD = new Map(BRACKET_LINES.map((line) => [BRACKET_WORDS[line], line] as const))
const TWO_NOTE_TREMOLO = /^ftrem([1-5])$/
const TEMPO = 'tempo:'
const TEMPO_WORD = 'tw:'
const NUMERAL = 'rn:'
const NASHVILLE = 'nn:'
const TEXT = 'txt:'
const FIGURES = 'fb:'
const HEAD = 'head:'
const INK = 'ink:'
const QUALIFIER = 'dq:'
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
const SWING_BY_WORD = lookup(SWING_WORDS)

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

export function readMarks(text: string): NoteMarks | null {
  const words = text.split(',').map((word) => word.trim())
  if (words.some((word) => word === '')) return null
  const articulations: Articulation[] = []
  const marks: {
    -readonly [K in keyof NoteMarks]: NoteMarks[K]
  } = {}
  const once = <K extends keyof NoteMarks>(key: K, value: NoteMarks[K]): boolean => {
    if (marks[key] !== undefined) return false
    marks[key] = value
    return true
  }
  for (const word of words) {
    const articulation = ARTICULATION_BY_WORD.get(word)
    const ornament = ORNAMENT_BY_WORD.get(word)
    const hairpin = HAIRPIN_BY_WORD.get(word)
    const octave = OCTAVE_WORDS.find((line) => line === word)
    const bracket = BRACKET_BY_WORD.get(word)
    const dynamic = DYNAMIC_WORDS.find((level) => level === word)
    const expression = EXPRESSION_BY_WORD.get(word)
    let read: boolean
    if (articulation) {
      read = !articulations.includes(articulation)
      articulations.push(articulation)
    } else if (ornament) read = once('ornament', ornament)
    else if (hairpin) read = once('hairpin', hairpin)
    else if (octave) read = once('octave', octave)
    else if (bracket) read = once('bracket', bracket)
    else if (dynamic) read = once('dynamic', dynamic)
    else if (expression) read = once('expression', expression)
    else if (word === 'arp') read = once('arpeggio', true)
    else if (word === 'arp^') read = once('arpeggio', 'up')
    else if (word === 'arpv') read = once('arpeggio', 'down')
    else if (word === 'nonarp') read = once('arpeggio', 'nonarp')
    else if (word === GLISS) read = once('glissando', true)
    else if (TWO_NOTE_TREMOLO.test(word))
      read = once(
        'twoNoteTremolo',
        TREMOLO_STROKES.find((strokes) => strokes === Number(word.slice('ftrem'.length))),
      )
    else if (SWING_BY_WORD.has(word)) read = once('swing', SWING_BY_WORD.get(word))
    else if (word.startsWith(TEMPO)) {
      const tempo = readTempo(word.slice(TEMPO.length))
      read = tempo !== null && once('tempo', tempo)
    } else if (word.startsWith(TEMPO_WORD)) {
      const said = TEMPO_WORDS.find((each) => each === word.slice(TEMPO_WORD.length))
      read = said !== undefined && once('tempoWord', said)
    } else if (word.startsWith(NASHVILLE)) {
      const nashville = readNashville(word.slice(NASHVILLE.length))
      read = nashville !== null && once('nashville', nashville)
    } else if (word.startsWith(NUMERAL)) {
      const numeral = readNumeral(word.slice(NUMERAL.length))
      read = numeral !== null && once('numeral', numeral)
    } else if (word.startsWith(TEXT)) {
      const text = readText(word.slice(TEXT.length))
      read = text !== null && once('text', text)
    } else if (word.startsWith(FIGURES)) {
      const figures = readText(word.slice(FIGURES.length))
      read = figures !== null && once('figures', figures)
    } else if (word === '(') read = once('slurStart', true)
    else if (word === '(^') read = once('slurStart', 'above')
    else if (word === '(v') read = once('slurStart', 'below')
    else if (word === ')') read = once('slurEnd', true)
    else if (word === 'stem^') read = once('stem', 'up')
    else if (word === 'art^') read = once('articSide', 'above')
    else if (word === 'tie^') read = once('tieSide', 'above')
    else if (word === 'tiev') read = once('tieSide', 'below')
    else if (word === 'tup^') read = once('tupletSide', 'above')
    else if (word === 'tupv') read = once('tupletSide', 'below')
    else if (word.startsWith(RATIO)) {
      const ratio = readRatio(word.slice(RATIO.length))
      read = ratio !== null && once('ratio', ratio)
    } else if (word === 'artv') read = once('articSide', 'below')
    else if (word === 'stemv') read = once('stem', 'down')
    else if (word === 'cue') read = once('cue', true)
    else if (word === 'mute') read = once('mute', true)
    else if (word === 'slash') read = once('slash', 'beat')
    else if (word === 'boxed') read = once('textBox', true)
    else if (word === 'tbold') read = once('textBold', true)
    else if (word === 'titalic') read = once('textItalic', true)
    else if (word === 'terase') read = once('textErase', true)
    else if (word === 'tbelow') read = once('textBelow', true)
    else if (word === 'tunder') read = once('textUnderline', true)
    else if (word === 'tstrike') read = once('textStrike', true)
    else if (word === 'systext') read = once('textSystem', true)
    else if (word === 'rslash') read = once('slash', 'rhythm')
    else if (word === 'lvtie') read = once('laissezVibrer', true)
    else if (word === 'forced') read = once('forced', true)
    else if (word === 'nostem') read = once('noStem', true)
    else if (word === 'nohead') read = once('noHead', true)
    else if (word === 'slurdash') read = once('slurDashed', true)
    else if (word === 'tiedash') read = once('tieDashed', true)
    else if (word === 'niente') read = once('niente', true)
    else if (word === 'fcaut') read = once('fingerCautionary', true)
    else if (word === 'trupper') read = once('trillUpper', true)
    else if (word === 'tapprox') read = once('tempoApprox', true)
    else if (word === 'hpwords') read = once('hairpinWords', true)
    else if (word === 'tupnonum') read = once('tupletNoNumber', true)
    else if (word === 'dyned') read = once('dynamicEditorial', true)
    else if (word === 'tupnobr') read = once('tupletNoBracket', true)
    else if (word === 'hppoco') read = once('pocoAPoco', true)
    else if (word === 'tword') read = once('tempoTextOnly', true)
    else if (word === 'noaccid') read = once('noAccid', true)
    else if (word === 'unc') read = once('uncautioned', true)
    else if (word === 'facc') read = once('featherAccel', true)
    else if (word === 'frit') read = once('featherRit', true)
    else if (word === 'tiein') read = once('tieIn', true)
    else if (word === 'nat') read = once('natural', true)
    else if (word === 'qtr^') read = once('quarter', 1)
    else if (word === 'qtrv') read = once('quarter', -1)
    else if (word.startsWith(MICROTONE)) {
      const microtone = word.slice(MICROTONE.length)
      read = isMicrotone(microtone) && once('microtone', microtone)
    } else if (word === 'beam') read = once('beam', 'join')
    else if (word === 'nobeam') read = once('beam', 'break')
    else if (word === 'beamstart') read = once('beam', 'start')
    else if (word === 'beamsec') read = once('beam', 'secondary')
    else if (word.startsWith(SHIFT)) {
      const shifts = readOffsets(word.slice(SHIFT.length))
      read = shifts !== null && once('shifts', shifts)
    } else if (word.startsWith(OFFSET)) {
      const offsets = readOffsets(word.slice(OFFSET.length))
      read = offsets !== null && once('offsets', offsets)
    } else if (word.startsWith(PASS)) {
      const passes = readPasses(word.slice(PASS.length))
      read = passes !== null && once('passes', passes)
    } else if (word.startsWith(HIDE)) {
      const hidden = readHidden(word.slice(HIDE.length))
      read = hidden !== null && once('hidden', hidden)
    } else if (word.startsWith(FINGER_TO)) {
      const finger = FINGERS.find((each) => String(each) === word.slice(FINGER_TO.length))
      read = finger !== undefined && once('fingerTo', finger)
    } else if (word.startsWith(FINAL)) {
      const speed = FINAL_SPEEDS.find((each) => String(each) === word.slice(FINAL.length))
      read = speed !== undefined && once('finalSpeed', speed)
    } else if (word.startsWith(LEVEL)) {
      const level = NOTE_LEVELS.find((each) => String(each) === word.slice(LEVEL.length))
      read = level !== undefined && once('level', level)
    } else if (word.startsWith(SIZE)) {
      const size = MARK_SIZES.find((each) => String(each) === word.slice(SIZE.length))
      read = size !== undefined && once('markSize', size)
    } else if (word.startsWith(TRILL)) {
      const accidental = TRILL_ACCIDENTALS.find((each) => each === word.slice(TRILL.length))
      read = accidental !== undefined && once('trillAccidental', accidental)
    } else if (word.startsWith(HOLD)) {
      const hold = FERMATA_HOLDS.find((each) => String(each) === word.slice(HOLD.length))
      read = hold !== undefined && once('fermataHold', hold)
    } else if (word.startsWith(QUALIFIER)) {
      const qualifier = DYNAMIC_QUALIFIERS.find((each) => each === word.slice(QUALIFIER.length))
      read = qualifier !== undefined && once('dynamicQualifier', qualifier)
    } else if (word.startsWith(INK)) {
      const ink = INKS.find((each) => each === word.slice(INK.length))
      read = ink !== undefined && once('ink', ink)
    } else if (word.startsWith(HEAD)) {
      const head = NOTEHEADS.find((each) => each === word.slice(HEAD.length))
      read = head !== undefined && once('head', head)
    } else if (word.startsWith(GRACE)) {
      const grace = readGrace(word.slice(GRACE.length))
      read = grace !== null && once('grace', grace)
    } else if (word.startsWith(APPOGGIATURA)) {
      const grace = readGrace(word.slice(APPOGGIATURA.length))
      read =
        grace !== null &&
        once(
          'grace',
          grace.map((g) => ({ ...g, appoggiatura: true as const })),
        )
    } else read = false
    if (!read) return null
  }
  return articulations.length > 0 ? { articulations, ...marks } : marks
}

export function writeMarks(marks: NoteMarks): string {
  const graceText = (grace: readonly GraceNote[]) =>
    (grace[0]?.appoggiatura ? APPOGGIATURA : GRACE) + grace.map(pitchText).join('+')
  return [
    ...(marks.articulations ?? []).map((articulation) => ARTICULATION_WORDS[articulation]),
    marks.ornament && ORNAMENT_WORDS[marks.ornament],
    marks.arpeggio &&
      (marks.arpeggio === 'up'
        ? 'arp^'
        : marks.arpeggio === 'down'
          ? 'arpv'
          : marks.arpeggio === 'nonarp'
            ? 'nonarp'
            : 'arp'),
    marks.slurStart &&
      (marks.slurStart === 'above' ? '(^' : marks.slurStart === 'below' ? '(v' : '('),
    marks.slurEnd && ')',
    marks.stem && (marks.stem === 'up' ? 'stem^' : 'stemv'),
    marks.beam && BEAM_WORDS[marks.beam],
    marks.head && `${HEAD}${marks.head}`,
    marks.ink && `${INK}${marks.ink}`,
    marks.dynamicQualifier && `${QUALIFIER}${marks.dynamicQualifier}`,
    marks.fermataHold && `${HOLD}${marks.fermataHold}`,
    marks.trillAccidental && `${TRILL}${marks.trillAccidental}`,
    marks.trillUpper && 'trupper',
    marks.tempoApprox && 'tapprox',
    marks.hairpinWords && 'hpwords',
    marks.tupletNoNumber && 'tupnonum',
    marks.dynamicEditorial && 'dyned',
    marks.tupletNoBracket && 'tupnobr',
    marks.pocoAPoco && 'hppoco',
    marks.tempoTextOnly && 'tword',
    marks.finalSpeed && `${FINAL}${marks.finalSpeed}`,
    marks.level && `${LEVEL}${marks.level}`,
    marks.markSize && `${SIZE}${marks.markSize}`,
    marks.fingerTo && `${FINGER_TO}${marks.fingerTo}`,
    marks.quarter && (marks.quarter === 1 ? 'qtr^' : 'qtrv'),
    marks.microtone && `${MICROTONE}${marks.microtone}`,
    marks.natural && 'nat',
    marks.cue && 'cue',
    marks.mute && 'mute',
    marks.slash && (marks.slash === 'beat' ? 'slash' : 'rslash'),
    marks.laissezVibrer && 'lvtie',
    marks.forced && 'forced',
    marks.noStem && 'nostem',
    marks.noHead && 'nohead',
    marks.slurDashed && 'slurdash',
    marks.tieDashed && 'tiedash',
    marks.niente && 'niente',
    marks.fingerCautionary && 'fcaut',
    marks.noAccid && 'noaccid',
    marks.uncautioned && 'unc',
    marks.featherAccel && 'facc',
    marks.featherRit && 'frit',
    marks.tieIn && 'tiein',
    marks.articSide && (marks.articSide === 'above' ? 'art^' : 'artv'),
    marks.tieSide && (marks.tieSide === 'above' ? 'tie^' : 'tiev'),
    marks.tupletSide && (marks.tupletSide === 'above' ? 'tup^' : 'tupv'),
    marks.ratio && `${RATIO}${marks.ratio.num}:${marks.ratio.numbase}:${marks.ratio.unit}`,
    marks.octave,
    marks.bracket && BRACKET_WORDS[marks.bracket],
    marks.glissando && GLISS,
    marks.twoNoteTremolo && `ftrem${marks.twoNoteTremolo}`,
    marks.dynamic,
    marks.hairpin && HAIRPIN_WORDS[marks.hairpin],
    marks.expression && EXPRESSION_WORDS[marks.expression],
    marks.grace && graceText(marks.grace),
    marks.tempo !== undefined && `${TEMPO}${marks.tempo}`,
    marks.tempoWord && `${TEMPO_WORD}${marks.tempoWord}`,
    marks.swing && SWING_WORDS[marks.swing],
    marks.numeral && `${NUMERAL}${marks.numeral}`,
    marks.nashville && `${NASHVILLE}${marks.nashville}`,
    marks.text && `${TEXT}${encodeURIComponent(marks.text)}`,
    marks.textBox && 'boxed',
    marks.textBold && 'tbold',
    marks.textItalic && 'titalic',
    marks.textErase && 'terase',
    marks.textBelow && 'tbelow',
    marks.textUnderline && 'tunder',
    marks.textStrike && 'tstrike',
    marks.textSystem && 'systext',
    marks.figures && `${FIGURES}${encodeURIComponent(marks.figures)}`,
    marks.hidden && marks.hidden.length > 0 && `${HIDE}${marks.hidden.join('+')}`,
    marks.passes && `${PASS}${marks.passes.join('+')}`,
    marks.offsets &&
      Object.keys(marks.offsets).length > 0 &&
      `${OFFSET}${Object.entries(marks.offsets)
        .map(([kind, by]) => `${kind}=${by}`)
        .join('+')}`,
    marks.shifts &&
      Object.keys(marks.shifts).length > 0 &&
      `${SHIFT}${Object.entries(marks.shifts)
        .map(([kind, by]) => `${kind}=${by}`)
        .join('+')}`,
  ]
    .filter((word): word is string => typeof word === 'string')
    .join(',')
}
