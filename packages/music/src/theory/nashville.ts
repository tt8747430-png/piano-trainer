import { pitchClass } from './pitch'
import { bassSuffix, chordSuffix, type Chord } from './chord'
import { printedSymbol, readQualitySuffix } from './chord-symbol'
import { INTERVALS, spellAbove } from './interval'
import type { Key } from './key'
import { letterIndex, pitchClassOf, type SpelledNote } from './note'
import { scaleIntervals } from './scale'

const MAJOR = scaleIntervals('major').map((each) => each.semitones)

const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹'

const raised = (suffix: string): string =>
  printedSymbol(suffix).replace(/\d/g, (digit) => SUPERSCRIPTS.charAt(Number(digit)))

const countedFrom = (key: Key): SpelledNote =>
  key.minor ? spellAbove(key.tonic, INTERVALS.m3) : key.tonic

function degreeNumber(spelled: SpelledNote, first: SpelledNote): string {
  const step = (letterIndex(spelled.letter) - letterIndex(first.letter) + 7) % 7
  const semitones = pitchClass(pitchClassOf(spelled) - pitchClassOf(first))
  const off = ((semitones - (MAJOR[step] ?? 0) + 18) % 12) - 6
  const sign = off < 0 ? '♭'.repeat(-off) : '♯'.repeat(off)
  return sign + String(step + 1)
}

function numbered(chord: Chord, key: Key, written: (suffix: string) => string): string {
  const first = countedFrom(key)
  const own = degreeNumber(chord.root, first) + written(chordSuffix(chord))
  return chord.bass ? `${own}/${degreeNumber(chord.bass, first)}${written(bassSuffix(chord))}` : own
}

export const nashvilleNumber = (chord: Chord, key: Key): string =>
  numbered(chord, key, (suffix) => suffix)

export const printedNashville = (chord: Chord, key: Key): string => numbered(chord, key, raised)

const NUMBER = /^([♭♯b#]{0,2})([1-7])(\S*?)(?:\/([♭♯b#]{0,2})([1-7])(\S*))?$/

const signs = (typed: string): string => typed.replaceAll('b', '♭').replaceAll('#', '♯')

export function readNashville(text: string): string | null {
  const read = NUMBER.exec(text.trim())
  if (!read) return null
  const [, sign = '', degree = '', tail = '', bassSign = '', bass, bassTail = ''] = read
  if ([tail, bassTail].some((each) => each !== '' && readQualitySuffix(each) === null)) return null
  return `${signs(sign)}${degree}${tail}${bass ? `/${signs(bassSign)}${bass}${bassTail}` : ''}`
}
