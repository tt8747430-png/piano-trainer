import {
  chordBass,
  chordSymbol,
  kindOfParts,
  spellChord,
  type Chord,
  type ChordKind,
} from './chord'
import { nameChords } from './chord-finder'
import { readSuffixParts } from './chord-grammar'
import { CHORD_QUALITIES, qualitySpellings, type ChordQuality } from './chord-quality'
import { noteName, parseNoteName, pitchClassOf, type SpelledNote } from './note'
import type { Key } from './key'
import { midi, type Midi } from './pitch'

export class ChordSymbolError extends Error {
  override readonly name = 'ChordSymbolError'
  readonly symbol: string

  constructor(symbol: string) {
    super(`Unknown chord symbol "${symbol}"`)
    this.symbol = symbol
  }
}

const normalise = (suffix: string): string =>
  suffix.replaceAll('♭', 'b').replaceAll('♯', '#').replaceAll('−', '-')
export type ChordLook = 'bracketed' | 'hidden' | 'answer'

export const lookedSymbol = (text: string, look: ChordLook | undefined): string =>
  look === 'bracketed' ? `(${text})` : text

export const printedSymbol = (symbol: string): string =>
  symbol.replaceAll('#', '♯').replace(/(?<=[A-G]b*)b|b(?=\d)/g, '♭')

interface SymbolParts {
  readonly root: string
  readonly letters: string
  readonly raised: string
  readonly bass: string
}

export const MAJOR_SEVENTHS = ['maj', 'Δ', 'M'] as const
export const MINORS = ['m', '−', 'min'] as const
export const DIMINISHEDS = ['°', 'dim'] as const
export const HALF_DIMINISHEDS = ['m7♭5', 'ø'] as const
export const CHORD_ROOTS = ['letters', 'german'] as const
export type ChordRoots = (typeof CHORD_ROOTS)[number]

export interface ChordPrint {
  readonly majorSeventh: (typeof MAJOR_SEVENTHS)[number]
  readonly minor: (typeof MINORS)[number]
  readonly diminished: (typeof DIMINISHEDS)[number]
  readonly halfDiminished: (typeof HALF_DIMINISHEDS)[number]
  readonly roots: ChordRoots
}

export const CHORD_PRINT: ChordPrint = {
  majorSeventh: 'maj',
  minor: 'm',
  diminished: '°',
  halfDiminished: 'm7♭5',
  roots: 'letters',
}

export const namedRoots = (symbol: string, roots: ChordRoots): string =>
  roots === 'german'
    ? symbol.replace(
        /(^|\/)B([♭b]?)/g,
        (_, before: string, flat: string) => `${before}${flat ? 'B' : 'H'}`,
      )
    : symbol

const FLAT_FIVE_EXTENSION = /^(\d+)♭5(.*)$/u

const isOf = (choices: readonly string[], letters: string): boolean => choices.includes(letters)

const AUGMENTED = '+'

function styledLetters(letters: string, raised: string, print: ChordPrint): string {
  const augmented = letters.startsWith(AUGMENTED) ? AUGMENTED : ''
  if (isOf(MAJOR_SEVENTHS, letters.slice(augmented.length)) && /^\d/.test(raised))
    return `${augmented}${print.majorSeventh}`
  if (isOf(MINORS, letters)) return print.minor
  if (isOf(DIMINISHEDS, letters)) return print.diminished
  return letters
}

const MAJOR_SEVENTH_IN_BRACKETS = /^\(maj(?=\d)/

export function printedParts(symbol: string, print: ChordPrint = CHORD_PRINT): SymbolParts {
  const parts = symbolParts(symbol)
  const { root, letters, raised } = printedAbove(parts, print)
  return { root, letters, raised, bass: printedBelow(parts.bass, print) }
}

function printedBelow(bass: string, print: ChordPrint): string {
  if (!/^\/[A-G]/.test(bass)) return bass
  const { root, letters, raised } = printedAbove(symbolParts(bass.slice(1)), print)
  return `/${root}${letters}${raised}`
}

function printedAbove(written: SymbolParts, print: ChordPrint): SymbolParts {
  const parts = { ...written, root: namedRoots(written.root, print.roots) }
  const flatFive = FLAT_FIVE_EXTENSION.exec(parts.raised)
  if (print.halfDiminished === 'ø' && isOf(MINORS, parts.letters) && flatFive)
    return { ...parts, letters: 'ø', raised: `${flatFive[1] ?? ''}${flatFive[2] ?? ''}` }
  return {
    ...parts,
    letters: styledLetters(parts.letters, parts.raised, print),
    raised: parts.raised.replace(MAJOR_SEVENTH_IN_BRACKETS, `(${print.majorSeventh}`),
  }
}

const NUMERAL_ROOT = /^[♭♯]?(?:VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)/
const NUMERAL_BASS = /\/(?=[♭♯]?[IViv]|[357]$)/

const NASHVILLE_ROOT = /^[♭♯]{0,2}[1-7]/
const NASHVILLE_BASS = /\/(?=[♭♯]{0,2}[1-7])/

const rootAndBass = (printed: string): { root: string; bassFrom: RegExp } => {
  const numeral = NUMERAL_ROOT.exec(printed)?.[0]
  if (numeral) return { root: numeral, bassFrom: NUMERAL_BASS }
  const number = NASHVILLE_ROOT.exec(printed)?.[0]
  if (number) return { root: number, bassFrom: NASHVILLE_BASS }
  return { root: /^[A-G][♯♭𝄪𝄫]*/u.exec(printed)?.[0] ?? '', bassFrom: /\/(?=[A-G])/ }
}

export function symbolParts(symbol: string): SymbolParts {
  const printed = printedSymbol(symbol)
  const { root, bassFrom } = rootAndBass(printed)
  const [chord = '', bass = ''] = printed.split(bassFrom)
  const quality = chord.slice(root.length)
  const [, letters = '', raised = ''] = /^([a-zA-Z°ø+]*?)((?:[♯♭]?\d|\(|sus|add|alt).*)?$/u.exec(
    quality,
  ) ?? [quality, quality, '']
  return { root, letters, raised, bass: bass ? `/${bass}` : '' }
}

export const printedNote = (spelled: SpelledNote): string => printedSymbol(noteName(spelled))

export const printedChord = (chord: Chord): string => printedSymbol(chordSymbol(chord))

const QUALITY_BY_SUFFIX = new Map<string, ChordQuality>(
  CHORD_QUALITIES.flatMap((quality) =>
    qualitySpellings(quality).map((spelling) => [normalise(spelling), quality] as const),
  ),
)

export function readQualitySuffix(suffix: string): ChordKind | null {
  const quality = QUALITY_BY_SUFFIX.get(normalise(suffix))
  if (quality) return quality
  const parts = readSuffixParts(suffix)
  return parts ? kindOfParts(parts) : null
}

const ROOT_LENGTHS = [3, 2, 1]

function rootAndQuality(text: string): Chord | null {
  const length = ROOT_LENGTHS.find((each) => parseNoteName(text.slice(0, each)))
  const root = parseNoteName(text.slice(0, length))
  const quality = readQualitySuffix(text.slice(length))
  return root && quality ? { root, quality } : null
}

function overAnother(symbol: string, slash: number): Chord | null {
  const upper = rootAndQuality(symbol.slice(0, slash))
  const lower = rootAndQuality(symbol.slice(slash + 1))
  return upper && lower ? { ...upper, bass: lower.root, bassQuality: lower.quality } : null
}

export function parseChordSymbol(symbol: string): Chord {
  const slash = symbol.lastIndexOf('/')
  const bass = slash > 0 ? parseNoteName(symbol.slice(slash + 1)) : null
  const chord = rootAndQuality(bass ? symbol.slice(0, slash) : symbol)
  if (chord) return bass ? { ...chord, bass: chordBass(chord.root, chord.quality, bass) } : chord
  const stacked = slash > 0 && !bass ? overAnother(symbol, slash) : null
  if (stacked) return stacked
  throw new ChordSymbolError(symbol)
}

const capital = (_: string, before: string, letter: string) => before + letter.toUpperCase()

export const rootsInCapitals = (typed: string): string =>
  typed.replace(/(^|[\s,;|/])([a-h])(?!dd|im|lt|om|ug|alf)(?![^(]*\))/g, capital)

const rootsOfChord = (typed: string): string =>
  typed
    .trim()
    .replace(/\s*([,;|/])\s*/g, '$1')
    .replace(/(^|[,;|/])([a-h])(?![^(]*\))/g, capital)

const GERMAN_FLATS = ['eses', 'ses']
const GERMAN_ROOT = /(^|\/)([A-H])(isis|eses|ses|is|es|s(?!us))?(?![♭b])/g

function lettersOfGerman(roots: ChordRoots) {
  return (typed: string, before: string, letter: string, sign = ''): string => {
    if (sign.startsWith('s') && !'AE'.includes(letter)) return typed
    if (letter === 'B' && !sign) return roots === 'german' ? `${before}Bb` : typed
    const accidental = sign.startsWith('is')
      ? '#'.repeat(sign.length / 2)
      : 'b'.repeat(GERMAN_FLATS.includes(sign) ? 2 : sign ? 1 : 0)
    return `${before}${letter === 'H' ? 'B' : letter}${accidental}`
  }
}

const OVER_A_CHORD = /[|;]/
const PLAIN_ROOT = /^[A-H](?:isis|eses|ses|is|es|s|[#♯b♭]*)$/

function slashesOf(typed: string): string {
  const [upper = '', lower, ...more] = typed.split(OVER_A_CHORD)
  if (lower === undefined || more.length > 0) return typed.replace(/,(?![^(]*\))/, '/')
  return `${upper}/${lower}${PLAIN_ROOT.test(lower) ? 'maj' : ''}`
}

export const typedChord = (typed: string, roots: ChordRoots = 'letters'): string =>
  slashesOf(rootsOfChord(typed)).replace(GERMAN_ROOT, lettersOfGerman(roots))

export function readChordSymbol(typed: string): Chord | null {
  try {
    return parseChordSymbol(typed.trim())
  } catch (error) {
    if (error instanceof ChordSymbolError) return null
    throw error
  }
}

interface ChordLine {
  readonly chords: readonly Chord[]
  readonly unread: readonly string[]
}

export function chordsOfLine(text: string): readonly Chord[] | null {
  const { chords, unread } = readChordLine(text)
  return chords.length > 0 && unread.length === 0 ? chords : null
}

const CHORD_WORD = /(?:[^\s,|(]|\([^)]*\)|\()+/g

function readChordLine(text: string): ChordLine {
  const chords: Chord[] = []
  const unread: string[] = []
  for (const word of text.match(CHORD_WORD) ?? []) {
    const chord = readChordSymbol(word)
    if (chord) chords.push(chord)
    else unread.push(word)
  }
  return { chords, unread }
}

export const NO_CHORD_ENTRY = 'noChord'

const NO_CHORD_TYPED = /^(?:n\.?\s?c\.?|none)$/i

const AGAIN_TYPED = ['%', '/']

export function readChordEntry(
  typed: string,
  previous: Chord | undefined,
): Chord | typeof NO_CHORD_ENTRY | null {
  const text = typed.trim()
  if (NO_CHORD_TYPED.test(text)) return NO_CHORD_ENTRY
  if (AGAIN_TYPED.includes(text)) return previous ?? null
  if (text.startsWith('/')) {
    const bass = parseNoteName(text.slice(1))
    if (!previous || !bass) return null
    const chord = { root: previous.root, quality: previous.quality }
    return pitchClassOf(bass) === pitchClassOf(previous.root)
      ? chord
      : { ...chord, bass: chordBass(previous.root, previous.quality, bass) }
  }
  return readChordSymbol(text)
}

const LOW_OCTAVE = 48
const TONES_OCTAVE = 60

export function equivalentChord(chord: Chord): Chord | undefined {
  const low = midi(LOW_OCTAVE + pitchClassOf(chord.bass ?? chord.root))
  const keys = [
    low,
    ...spellChord(chord.root, chord.quality).map((tone) =>
      midi(TONES_OCTAVE + pitchClassOf(tone.note)),
    ),
  ]
  const written = chordSymbol(chord)
  const named = nameChords(keys)
    .filter((found) => found.leftOut.length === 0)
    .flatMap((found) => {
      const read = readChordSymbol(found.symbol)
      return read ? [read] : []
    })
  const found = [...new Set(named.map(chordSymbol))]
  const symbols = found.includes(written) ? found : [written, ...found]
  const next = symbols[(symbols.indexOf(written) + 1) % symbols.length]
  return next === written ? undefined : named.find((each) => chordSymbol(each) === next)
}

export function chordPlayed(keys: readonly Midi[], key: Key): Chord | undefined {
  for (const { symbol } of nameChords(
    [...keys].sort((a, b) => a - b),
    key,
  )) {
    const chord = readChordSymbol(symbol)
    if (chord) return chord
  }
  return undefined
}
