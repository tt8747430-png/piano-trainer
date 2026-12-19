import { chordBass, qualityIntervals, type Chord, type ChordKind } from './chord'
import { CIRCLE_OF_FIFTHS } from './circle'
import { isWrittenKey, keySignature, type Key } from './key'
import { pitchClassOf } from './note'
import { hasMinorThird, numeralBass, numeralOf, type Numeral } from './numerals'
import { chordInKey } from './passing-chords'
import { pitchClass } from './pitch'
import { spellInKey } from './scale'

export interface KeyReading {
  readonly key: Key
  readonly held: number
  readonly score: number
}

export interface ChordReading {
  readonly chord: Chord
  readonly numeral: Numeral | null
  readonly inKey: boolean
}

const KEYS: readonly Key[] = [
  ...CIRCLE_OF_FIFTHS.map((place) => place.major),
  ...CIRCLE_OF_FIFTHS.map((place) => place.minor),
]

const hasInterval = (quality: ChordKind, steps: number, semitones: number): boolean =>
  qualityIntervals(quality).some((each) => each.steps === steps && each.semitones === semitones)

const isDominant = (quality: ChordKind): boolean =>
  hasInterval(quality, 2, 4) && (quality === 'maj' || hasInterval(quality, 6, 10))

const isTonic = (chord: Chord | undefined, key: Key): boolean =>
  chord !== undefined &&
  pitchClassOf(chord.root) === pitchClassOf(key.tonic) &&
  hasInterval(chord.quality, 2, key.minor ? 3 : 4) &&
  hasInterval(chord.quality, 4, 7)

function spelledIn(chord: Chord, key: Key): Chord {
  const root = spellInKey(pitchClassOf(chord.root), key)
  const respelled: Chord = chord.bass
    ? {
        root,
        quality: chord.quality,
        bass: chordBass(root, chord.quality, spellInKey(pitchClassOf(chord.bass), key)),
      }
    : { root, quality: chord.quality }
  return chordInKey(respelled, key) ? respelled : chord
}

const isLeadingChord = (quality: ChordKind): boolean =>
  hasInterval(quality, 2, 3) && hasInterval(quality, 4, 6)

function appliedNumeral(chord: Chord, next: Chord | undefined, key: Key): Numeral | null {
  if (!next) return null
  const dominant = isDominant(chord.quality)
  const leading = !dominant && isLeadingChord(chord.quality)
  if (!dominant && !leading) return null
  const step = dominant ? 5 : 1
  if (pitchClass(pitchClassOf(chord.root) + step) !== pitchClassOf(next.root)) return null
  const target = numeralOf(next, key)
  if (!target || (target.degree === 0 && target.shift === 0)) return null
  const bass = numeralBass(chord)
  return {
    degree: dominant ? 4 : 6,
    shift: 0,
    quality: chord.quality,
    ...(bass ? { bass } : {}),
    of: { degree: target.degree, shift: target.shift, minor: hasMinorThird(next.quality) },
  }
}

export function readInKey(chords: readonly Chord[], key: Key): ChordReading[] {
  const spelled = chords.map((chord) => spelledIn(chord, key))
  return spelled.map((chord, place) => {
    const inKey = chordInKey(chord, key)
    const applied = inKey ? null : appliedNumeral(chord, spelled[place + 1], key)
    return { chord, numeral: applied ?? numeralOf(chord, key), inKey }
  })
}

function spelledAsTyped(key: Key, chords: readonly Chord[]): Key {
  const tonic = chords.find((chord) => pitchClassOf(chord.root) === pitchClassOf(key.tonic))?.root
  const typed = tonic && { tonic, minor: key.minor }
  return typed && isWrittenKey(typed) ? typed : key
}

const tonicSounds = (chords: readonly Chord[], key: Key): boolean =>
  chords.some((chord) => isTonic(chord, key))

function cadences(chords: readonly Chord[], key: Key): number {
  const dominant = pitchClass(pitchClassOf(key.tonic) + 7)
  return chords.filter(
    (chord, place) =>
      pitchClassOf(chord.root) === dominant &&
      isDominant(chord.quality) &&
      isTonic(chords[place + 1], key),
  ).length
}

export function keysOfChords(chords: readonly Chord[]): KeyReading[] {
  return KEYS.flatMap((circleKey) => {
    const key = spelledAsTyped(circleKey, chords)
    const read = readInKey(chords, key)
    const held = read.filter((reading) => reading.inKey).length
    if (held === 0) return []
    const applied = read.filter((reading) => reading.numeral?.of).length
    const score =
      2 * held +
      (isTonic(chords[0], key) ? 1 : 0) +
      (isTonic(chords.at(-1), key) ? 2 : 0) +
      applied +
      2 * cadences(chords, key)
    return [{ key, held, score }]
  }).sort(
    (a, b) =>
      b.score - a.score ||
      Number(tonicSounds(chords, b.key)) - Number(tonicSounds(chords, a.key)) ||
      Math.abs(keySignature(a.key)) - Math.abs(keySignature(b.key)) ||
      Number(a.key.minor) - Number(b.key.minor),
  )
}
