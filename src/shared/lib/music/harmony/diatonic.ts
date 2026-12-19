import type { ChordQuality } from '../chord-quality'
import type { Key } from '../key'
import type { SpelledNote } from '../note'
import { numeralOf, type Numeral } from '../numerals'
import { keyScale, type ScaleKind } from '../scale'
import { scaleChords, SIZE_NOTES, type ChordSize } from '../scale-chord'

export type MinorKeyRule = 'dominant-raised' | 'natural-and-raised'

const DOMINANT = 4
const LEADING = 6

export interface KeyDegree {
  readonly degree: number
  readonly scale: ScaleKind
}

export function keyDegrees(key: Key, rule: MinorKeyRule = 'dominant-raised'): KeyDegree[] {
  const own = keyScale(key)
  const degrees = [0, 1, 2, 3, 4, 5, 6]
  if (!key.minor || key.mode) return degrees.map((degree) => ({ degree, scale: own }))
  return degrees.flatMap((degree): KeyDegree[] => {
    const natural = { degree, scale: own }
    const raised = { degree, scale: 'harmonic' }
    if (rule === 'natural-and-raised')
      return degree === DOMINANT || degree === LEADING ? [raised, natural] : [natural]
    return degree === DOMINANT ? [raised] : [natural]
  })
}

export interface DiatonicChord {
  readonly degree: number
  readonly root: SpelledNote
  readonly quality: ChordQuality
  readonly numeral: Numeral
}

export function diatonicChords(
  key: Key,
  size: ChordSize,
  rule: MinorKeyRule = 'dominant-raised',
): DiatonicChord[] {
  const degrees = keyDegrees(key, rule)
  const stacks = new Map(
    [...new Set(degrees.map(({ scale }) => scale))].map((scale) => [
      scale,
      scaleChords(key.tonic, scale, SIZE_NOTES[size]),
    ]),
  )
  return degrees.flatMap(({ degree, scale }) => {
    const chord = stacks.get(scale)?.[degree]
    const numeral = chord?.quality && numeralOf({ root: chord.root, quality: chord.quality }, key)
    return chord?.quality && numeral
      ? [{ degree, root: chord.root, quality: chord.quality, numeral }]
      : []
  })
}
