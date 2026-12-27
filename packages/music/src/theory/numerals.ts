import {
  isTableQuality,
  qualityIntervals,
  qualitySuffix,
  spellChord,
  type Chord,
  type ChordKind,
} from './chord'
import { qualityWithIntervals, type ChordQuality } from './chord-quality'
import { readQualitySuffix } from './chord-symbol'
import { INTERVALS, spellAbove } from './interval'
import type { Key } from './key'
import { letterIndex, pitchClassOf, plainRoot, type SpelledNote } from './note'
import { pitchClass } from './pitch'
import type { ChurchMode } from './key'
import { keyScale, spellScale, type ScaleKind } from './scale'
import {
  CHORD_SIZES,
  ROMAN_NUMERALS,
  scaleChordAt,
  scaleChords,
  SIZE_NOTES,
  type ChordSize,
} from './scale-chord'
import { availableTensions } from './chord-quality'
import type { Tone } from './tone'

export const NAMED_NUMERALS = ['it', 'fr', 'ger', 'subV', 'cadential'] as const
export type NamedNumeral = (typeof NAMED_NUMERALS)[number]

export interface Numeral {
  readonly degree: number
  readonly shift: -1 | 0 | 1
  readonly quality: ChordKind
  readonly of?: AppliedDegree
  readonly bass?: NumeralBass
  readonly upTo?: GrowthStop
  readonly named?: NamedNumeral
}

const OWN_NAMES: Readonly<Record<Exclude<NamedNumeral, 'subV'>, string>> = {
  it: 'It+6',
  fr: 'Fr+6',
  ger: 'Ger+6',
  cadential: 'Cad6/4',
}

type GrowthStop = Exclude<ChordSize, 'ninths'>
const STOP_TONES: ReadonlyMap<GrowthStop, string> = new Map<GrowthStop, string>([
  ['triads', '7'],
  ['sevenths', '9'],
])
const TONE_STOPS = new Map([...STOP_TONES].map(([size, tone]) => [tone, size] as const))
const STOPPED = /^(.*)\(no([79])\)$/

const NUMERAL_BASSES = ['3rd', '5th', '7th'] as const
type NumeralBass = (typeof NUMERAL_BASSES)[number]
const BASS_DIGITS: ReadonlyMap<NumeralBass, string> = new Map(
  NUMERAL_BASSES.map((role) => [role, role.charAt(0)] as const),
)
const DIGIT_BASSES = new Map([...BASS_DIGITS].map(([role, digit]) => [digit, role] as const))

interface AppliedDegree {
  readonly degree: number
  readonly shift: -1 | 0 | 1
  readonly minor: boolean
}

const TOKEN = /^([b♭#♯]?)(VII|VI|V|IV|III|II|I|vii|vi|v|iv|iii|ii|i)(.*)$/
const APPLIED = /^(.*)\/([b♭#♯]?)(VII|VI|V|IV|III|II|I|vii|vi|v|iv|iii|ii|i)$/
const OVER_BASS = /^(.*)\/([357])$/
const SHIFTS = new Map<string, -1 | 0 | 1>([
  ['', 0],
  ['b', -1],
  ['♭', -1],
  ['#', 1],
  ['♯', 1],
])

const LOWER_TAILS: ReadonlyMap<ChordQuality, string> = new Map<ChordQuality, string>([
  ['min', ''],
  ['m6', '6'],
  ['m69', '6/9'],
  ['madd9', 'add9'],
  ['m7', '7'],
  ['mM7', 'maj7'],
  ['m9', '9'],
  ['mM9', 'maj9'],
  ['m11', '11'],
  ['m13', '13'],
  ['dim', '°'],
  ['o7', '°7'],
  ['hd', 'ø7'],
  ['hd9', 'ø9'],
])
const LOWER_QUALITIES = new Map([...LOWER_TAILS].map(([quality, tail]) => [tail, quality] as const))

export const hasMinorThird = (quality: ChordKind): boolean =>
  isTableQuality(quality)
    ? LOWER_TAILS.has(quality)
    : quality.triad === 'min' || quality.triad === 'dim'
const TAIL_ALIASES: ReadonlyMap<string, string> = new Map([
  ['o', '°'],
  ['o7', '°7'],
  ['ø', 'ø7'],
  ['Maj7', 'maj7'],
  ['M7', 'maj7'],
  ['Maj9', 'maj9'],
  ['M9', 'maj9'],
])

type PlainTriad = 'maj' | 'min' | 'dim' | 'aug'

const PLAIN_TRIADS: ReadonlySet<ChordKind> = new Set<PlainTriad>(['maj', 'min', 'dim', 'aug'])

const isPlainTriad = (quality: ChordKind): quality is PlainTriad =>
  isTableQuality(quality) && PLAIN_TRIADS.has(quality)

function grownSeventh(triad: PlainTriad): ChordQuality {
  const seventh = qualityWithIntervals([...qualityIntervals(triad), INTERVALS.m7])
  if (!seventh) throw new RangeError(`${triad} with a minor 7th has no name`)
  return seventh
}

export const numeralGrows = (numeral: Numeral): boolean =>
  isPlainTriad(numeral.quality) && numeral.upTo !== 'triads'

const grownTo = (size: ChordSize, upTo: GrowthStop | undefined): ChordSize =>
  upTo !== undefined && CHORD_SIZES.indexOf(upTo) < CHORD_SIZES.indexOf(size) ? upTo : size

function keyNinth(root: SpelledNote, scale: readonly Tone[]): number {
  const above = (letterIndex(root.letter) + 1) % 7
  const next = scale.find((tone) => letterIndex(tone.note.letter) === above)
  return next && pitchClass(next.pitchClass - pitchClassOf(root)) === 1 ? 13 : 14
}

function grownNinth(seventh: ChordQuality, ninth: number): ChordQuality {
  const tension = availableTensions(seventh).find((each) => each.semitones === ninth)
  return (tension && qualityWithIntervals([...qualityIntervals(seventh), tension])) ?? seventh
}

function lowerQuality(tail: string): ChordKind | null {
  const short = LOWER_QUALITIES.get(TAIL_ALIASES.get(tail) ?? tail)
  if (short) return short
  const full = readQualitySuffix(tail)
  return full && hasMinorThird(full) ? full : null
}

function readDegree(
  sign: string,
  roman: string,
): { readonly degree: number; readonly shift: -1 | 0 | 1 } | null {
  const degree = ROMAN_NUMERALS.findIndex((each) => each === roman.toUpperCase())
  const shift = SHIFTS.get(sign)
  return degree < 0 || shift === undefined ? null : { degree, shift }
}

const SIXTHS_BY_NAME: ReadonlyMap<string, Numeral> = new Map<string, Numeral>([
  ['Ger+6', { degree: 5, shift: -1, quality: 'd7', named: 'ger' }],
  ['Fr+6', { degree: 5, shift: -1, quality: 'b5', named: 'fr' }],
  [
    'It+6',
    {
      degree: 5,
      shift: -1,
      quality: {
        triad: 'maj',
        size: 7,
        seventh: 'minor',
        added: [],
        alterations: [],
        noFifth: true,
      },
      named: 'it',
    },
  ],
])

export function parseNumeral(written: string): Numeral | null {
  const sixth = SIXTHS_BY_NAME.get(written)
  if (sixth) return sixth
  const read = parsedNumeral(written)
  return read && /^subV/.test(written) ? { ...read, named: 'subV' } : read
}

function parsedNumeral(written: string): Numeral | null {
  const token = unaliased(written)
  const applied = APPLIED.exec(token)
  if (applied) {
    const [, own = '', sign = '', roman = ''] = applied
    const numeral = parseOwnNumeral(own)
    const of = readDegree(sign, roman)
    return !numeral || !of
      ? null
      : { ...numeral, of: { ...of, minor: roman !== roman.toUpperCase() } }
  }
  return parseOwnNumeral(token)
}

function unaliased(token: string): string {
  if (token === 'N') return '♭II'
  if (token === 'N6') return '♭II/3'
  return token.replace(/^subV7?(?=\/|$)/, '♭II7')
}

function parseOwnNumeral(token: string): Numeral | null {
  const over = OVER_BASS.exec(token)
  if (over) {
    const [, own = '', digit = ''] = over
    const numeral = parseOwnNumeral(own)
    const bass = DIGIT_BASSES.get(digit)
    return !numeral || numeral.bass || !bass ? null : { ...numeral, bass }
  }
  const stopped = STOPPED.exec(token)
  if (stopped) {
    const [, own = '', tone = ''] = stopped
    const numeral = parseOwnNumeral(own)
    const upTo = TONE_STOPS.get(tone)
    return !numeral || numeral.bass || numeral.upTo || !upTo || !isPlainTriad(numeral.quality)
      ? null
      : { ...numeral, upTo }
  }
  const match = TOKEN.exec(token)
  if (!match) return null
  const [, sign = '', roman = '', tail = ''] = match
  const read = readDegree(sign, roman)
  const quality = roman === roman.toUpperCase() ? readQualitySuffix(tail) : lowerQuality(tail)
  return !read || !quality ? null : { ...read, quality }
}

const NUMERAL_TOKEN = /(?:[^\s,\-–—(]|\([^)]*\)|\()+/g

export const readsAsNumerals = (line: unknown): line is string =>
  typeof line === 'string' && (parseNumerals(line)?.length ?? 0) > 0

export function parseNumerals(text: string): Numeral[] | null {
  const tokens = text.match(NUMERAL_TOKEN) ?? []
  const numerals: Numeral[] = []
  for (const token of tokens) {
    const numeral = parseNumeral(token)
    if (!numeral) return null
    numerals.push(numeral)
  }
  return numerals.length > 0 ? numerals : null
}

const isNeapolitan = (numeral: Numeral): boolean =>
  numeral.degree === 1 &&
  numeral.shift === -1 &&
  numeral.quality === 'maj' &&
  !numeral.of &&
  !numeral.upTo &&
  (numeral.bass === undefined || numeral.bass === '3rd')

export function numeralText(numeral: Numeral): string {
  if (isNeapolitan(numeral)) return numeral.bass ? 'N6' : 'N'
  if (numeral.named && numeral.named !== 'subV') return OWN_NAMES[numeral.named]
  if (numeral.named === 'subV') {
    const own = `subV${qualitySuffix(numeral.quality)}`
    return numeral.of ? `${own}/${appliedText(numeral.of)}` : own
  }
  const sign = numeral.shift < 0 ? '♭' : numeral.shift > 0 ? '♯' : ''
  const roman = ROMAN_NUMERALS[numeral.degree] ?? ''
  const tail = isTableQuality(numeral.quality) ? LOWER_TAILS.get(numeral.quality) : undefined
  const own =
    sign +
    (tail === undefined ? roman + qualitySuffix(numeral.quality) : roman.toLowerCase() + tail) +
    (numeral.upTo ? `(no${STOP_TONES.get(numeral.upTo) ?? ''})` : '') +
    (numeral.bass ? `/${BASS_DIGITS.get(numeral.bass) ?? ''}` : '')
  return numeral.of ? `${own}/${appliedText(numeral.of)}` : own
}

function appliedText(of: AppliedDegree): string {
  const roman = ROMAN_NUMERALS[of.degree] ?? ''
  return (of.shift < 0 ? '♭' : of.shift > 0 ? '♯' : '') + (of.minor ? roman.toLowerCase() : roman)
}

export const numeralsLine = (numerals: readonly Numeral[]): string =>
  numerals.map(numeralText).join(' – ')

export const numeralsParam = (numerals: readonly Numeral[]): string =>
  numerals.map(numeralText).join('-').replaceAll('♭', 'b').replaceAll('♯', '#')

const withOwnNinth = <Kind extends ChordKind>(quality: Kind): Kind | 'hd9' =>
  quality === 'hd' ? 'hd9' : quality

const onRaisedDegree = (degree: number, quality: ChordKind): boolean =>
  (degree === 6 && (quality === 'dim' || quality === 'o7' || quality === 'hd')) ||
  (degree === 5 && (quality === 'dim' || quality === 'hd'))

const leadingTone = (numeral: Numeral): boolean =>
  numeral.shift === 0 && onRaisedDegree(numeral.degree, numeral.quality)

export function numeralChord(
  numeral: Numeral,
  key: Key,
  size: ChordSize,
  mode?: ChurchMode,
): Chord {
  const { of, bass, upTo, ...own } = numeral
  const grown = grownTo(size, upTo)
  const chord = of ? ownChord(own, appliedKey(of, key), grown) : ownChord(own, key, grown, mode)
  const tone = bass && spellChord(chord.root, chord.quality).find((each) => each.role === bass)
  return tone ? { ...chord, bass: tone.note } : chord
}

export function numeralBass(chord: Chord): NumeralBass | undefined {
  if (!chord.bass) return undefined
  const pc = pitchClassOf(chord.bass)
  const role = spellChord(chord.root, chord.quality).find((tone) => tone.pitchClass === pc)?.role
  return NUMERAL_BASSES.find((each) => each === role)
}

function appliedKey(of: AppliedDegree, key: Key): Key {
  const tonic = ownChord(
    { degree: of.degree, shift: of.shift, quality: of.minor ? 'dim' : 'maj' },
    key,
    'triads',
  ).root
  return { tonic, minor: of.minor }
}

function ownChord(numeral: Numeral, key: Key, size: ChordSize, mode?: ChurchMode): Chord {
  const keyKind = keyScale(key)
  const kind: ScaleKind = mode ?? keyKind
  const written = spellScale(key.tonic, keyKind)
  const scale = mode ? spellScale(key.tonic, mode) : written
  const from = key.minor && numeral.shift < 0 ? spellScale(key.tonic, 'major') : written
  const tone = from[numeral.degree]
  if (!tone) throw new RangeError(`A scale has no degree ${numeral.degree}`)
  const { quality } = numeral
  if (key.minor && leadingTone(numeral)) {
    const root = spellAbove(tone.note, { steps: 0, semitones: 1 })
    if (size === 'triads' || quality !== 'dim') return { root, quality }
    return { root, quality: numeral.degree === 6 ? 'o7' : 'hd' }
  }
  const root =
    numeral.shift === 0
      ? tone.note
      : plainRoot(spellAbove(tone.note, { steps: 0, semitones: numeral.shift }))
  if (!isPlainTriad(quality)) return { root, quality }
  const degree = scale.findIndex((each) => each.pitchClass === pitchClassOf(root))
  const own = degree < 0 ? undefined : scaleChords(key.tonic, kind, 3)[degree]?.quality
  if (own === quality) {
    const grown = scaleChordAt(key.tonic, kind, degree, SIZE_NOTES[size])
    return size === 'ninths' ? { ...grown, quality: withOwnNinth(grown.quality) } : grown
  }
  if (size === 'triads') return { root, quality }
  const seventh = grownSeventh(quality)
  if (size === 'sevenths') return { root, quality: seventh }
  return { root, quality: withOwnNinth(grownNinth(seventh, keyNinth(root, scale))) }
}

export function numeralOf(chord: Chord, key: Key): Numeral | null {
  const degree = (letterIndex(chord.root.letter) - letterIndex(key.tonic.letter) + 7) % 7
  const tone = spellScale(key.tonic, keyScale(key))[degree]
  if (!tone) return null
  const distance = pitchClass(pitchClassOf(chord.root) - tone.pitchClass)
  const bass = numeralBass(chord)
  const over = bass ? { bass } : {}
  if (key.minor && distance === 1 && onRaisedDegree(degree, chord.quality)) {
    return { degree, shift: 0, quality: chord.quality, ...over }
  }
  const shift = distance === 0 ? 0 : distance === 1 ? 1 : distance === 11 ? -1 : null
  return shift === null ? null : { degree, shift, quality: chord.quality, ...over }
}

function degreeIn(note: SpelledNote, key: Key): string | null {
  const degree = (letterIndex(note.letter) - letterIndex(key.tonic.letter) + 7) % 7
  const tone = spellScale(key.tonic, keyScale(key))[degree]
  if (!tone) return null
  const distance = pitchClass(pitchClassOf(note) - tone.pitchClass)
  const sign = distance === 0 ? '' : distance === 1 ? '♯' : distance === 11 ? '♭' : null
  return sign === null ? null : `${sign}${degree + 1}`
}

export function nashvilleOf(chord: Chord, key: Key): string | null {
  const root = degreeIn(chord.root, key)
  const bass = chord.bass ? degreeIn(chord.bass, key) : ''
  return root === null || bass === null
    ? null
    : `${root}${qualitySuffix(chord.quality)}${bass ? `/${bass}` : ''}`
}

const NASHVILLE = /^([♭♯b#]?)([1-7])([^/\s]*)(?:\/([♭♯b#]?)([1-7]))?$/

export function readNashville(text: string): string | null {
  const read = NASHVILLE.exec(text.trim())
  if (!read) return null
  const [, sign = '', degree = '', tail = '', bassSign = '', bass] = read
  if (tail !== '' && readQualitySuffix(tail) === null) return null
  const signOf = (each: string) => (each === 'b' ? '♭' : each === '#' ? '♯' : each)
  return `${signOf(sign)}${degree}${tail}${bass ? `/${signOf(bassSign)}${bass}` : ''}`
}
