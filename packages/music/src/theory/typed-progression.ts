import { chordsOfLine, rootsInCapitals } from './chord-symbol'
import { hasMinorThird, numeralsParam, parseNumerals, type Numeral } from './numerals'
import { keyParam, type Key, type KeyParam } from './key'
import { keysOfChords, readInKey } from './key-of-chords'

interface TypedProgression {
  readonly numerals: readonly Numeral[]
  readonly key: Key
}

const TO_MOVE_KEY = 3

export function readProgression(text: string, key: Key): TypedProgression | null {
  const numerals = parseNumerals(text)
  if (numerals) return { numerals, key }
  const chords = chordsOfLine(rootsInCapitals(text))
  if (!chords) return null
  const found = keysOfChords(chords)
  const [best] = found
  const shown = found.find((reading) => keyParam(reading.key) === keyParam(key))
  const moves =
    best !== undefined &&
    chords.length >= TO_MOVE_KEY &&
    best.held > (shown?.held ?? 0) &&
    (shown?.held ?? 0) < chords.length
  const readIn = moves ? best.key : key
  const read = readInKey(chords, readIn).map((reading) => reading.numeral)
  return read.every((numeral): numeral is Numeral => numeral !== null)
    ? { numerals: read, key: readIn }
    : null
}

const WORD = /[^\s,|–—]+/g

export const unreadInProgression = (text: string): string | undefined =>
  (text.match(WORD) ?? []).find(
    (word) => parseNumerals(word) === null && chordsOfLine(rootsInCapitals(word)) === null,
  )

export function typedSearch(text: string, key: Key): { key: KeyParam; p: string } | null {
  const read = readProgression(text, key)
  return read && { key: keyParam(read.key), p: numeralsParam(read.numerals) }
}

export function tonicMinor(numerals: readonly Numeral[]): boolean | null {
  const tonic = numerals.find(
    (numeral) => numeral.degree === 0 && numeral.shift === 0 && numeral.of === undefined,
  )
  return tonic ? hasMinorThird(tonic.quality) : null
}
