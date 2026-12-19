import { qualitySuffix, type Chord } from './chord'
import type { Key } from './key'
import { letterIndex, pitchClassOf, type SpelledNote } from './note'
import { scaleIntervals } from './scale'

const MAJOR = scaleIntervals('major').map((each) => each.semitones)

const SUPERSCRIPTS: Readonly<Record<string, string>> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
}

function degreeNumber(spelled: SpelledNote, tonic: SpelledNote): string {
  const step = (letterIndex(spelled.letter) - letterIndex(tonic.letter) + 7) % 7
  const semitones = (pitchClassOf(spelled) - pitchClassOf(tonic) + 12) % 12
  const off = ((semitones - (MAJOR[step] ?? 0) + 18) % 12) - 6
  const sign = off < 0 ? '♭'.repeat(-off) : '♯'.repeat(off)
  return sign + String(step + 1)
}

const raisedSuffix = (chord: Chord): string =>
  qualitySuffix(chord.quality)
    .replace(/^Maj/, 'maj')
    .replace(/\d/g, (digit) => SUPERSCRIPTS[digit] ?? digit)

export function nashvilleNumber(chord: Chord, key: Key): string {
  const own = degreeNumber(chord.root, key.tonic) + raisedSuffix(chord)
  return chord.bass ? `${own}/${degreeNumber(chord.bass, key.tonic)}` : own
}
