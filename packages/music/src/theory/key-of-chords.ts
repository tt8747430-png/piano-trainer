import { chordBass, qualityIntervals, type Chord, type ChordKind } from './chord'
import { CIRCLE_KEYS, sameKey } from './circle'
import { isWrittenKey, keyMovedTo, keySignature, modeAbove, modeKey, type Key } from './key'
import { pitchClassOf } from './note'
import { appliedTo, numeralBass, numeralOf, type Numeral } from './numerals'
import { chordInKey } from './passing-chords'
import { pitchClass } from './pitch'
import { inMajor, spellInKey } from './scale'

interface KeyReading {
  readonly key: Key
  readonly held: number
  readonly score: number
}

interface ChordReading {
  readonly chord: Chord
  readonly numeral: Numeral | null
  readonly inKey: boolean
}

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
  const rises = pitchClass(pitchClassOf(next.root) - pitchClassOf(chord.root))
  const target = appliedTo(next, key)
  if (!target) return null
  const bass = numeralBass(chord)
  const toTonic = target.degree === 0 && target.shift === 0
  if (dominant && rises === 11 && hasInterval(chord.quality, 6, 10))
    return {
      degree: 1,
      shift: -1,
      quality: chord.quality,
      named: 'subV',
      ...(bass ? { bass } : {}),
      ...(toTonic
        ? {}
        : {
            of: target,
          }),
    }
  if (rises !== (dominant ? 5 : 1) || toTonic) return null
  return {
    degree: dominant ? 4 : 6,
    shift: 0,
    quality: chord.quality,
    ...(bass ? { bass } : {}),
    of: target,
  }
}

function augmentedSixth(chord: Chord, next: Chord | undefined, key: Key): Numeral | null {
  if (!next || chord.bass) return null
  if (pitchClass(pitchClassOf(chord.root) - pitchClassOf(key.tonic)) !== 8) return null
  if (pitchClass(pitchClassOf(next.root) - pitchClassOf(key.tonic)) !== 7) return null
  const { quality } = chord
  if (!hasInterval(quality, 2, 4) || !hasInterval(quality, 6, 10)) return null
  const named = hasInterval(quality, 4, 7) ? 'ger' : hasInterval(quality, 4, 6) ? 'fr' : 'it'
  if (named === 'ger' && !key.minor) return null
  return { degree: 5, shift: key.minor ? 0 : -1, quality, named }
}

export function readInKey(chords: readonly Chord[], key: Key): ChordReading[] {
  const spelled = chords.map((chord) => spelledIn(chord, key))
  return spelled.map((chord, place) => {
    const inKey = chordInKey(chord, key)
    const next = spelled[place + 1]
    const sixth = augmentedSixth(chord, next, key)
    const applied = sixth ?? (inKey ? null : appliedNumeral(chord, next, key))
    const numeral = applied ?? numeralOf(chord, key)
    const cadential =
      numeral?.degree === 0 &&
      numeral.shift === 0 &&
      numeral.bass === '5th' &&
      next !== undefined &&
      pitchClass(pitchClassOf(next.root) - pitchClassOf(key.tonic)) === 7 &&
      isDominant(next.quality)
    return {
      chord,
      numeral: cadential && numeral ? { ...numeral, named: 'cadential' } : numeral,
      inKey,
    }
  })
}

function spelledAsTyped(key: Key, chords: readonly Chord[]): Key {
  const tonic = chords.find((chord) => pitchClassOf(chord.root) === pitchClassOf(key.tonic))?.root
  const typed = tonic && keyMovedTo(key, tonic)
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

function modalKey(chords: readonly Chord[]): Key | null {
  const [first] = chords
  const last = chords.at(-1)
  if (!first || !last || pitchClassOf(first.root) !== pitchClassOf(last.root)) return null
  const heard = new Set(
    chords.flatMap((chord) =>
      qualityIntervals(chord.quality).map((each) =>
        pitchClass(pitchClassOf(chord.root) + each.semitones),
      ),
    ),
  )
  const parents = Array.from({ length: 12 }, (_, tonic) => tonic).filter((tonic) =>
    [...heard].every((pc) => inMajor(pitchClass(pc - tonic))),
  )
  const [parent] = parents
  if (parent === undefined || parents.length > 1) return null
  const mode = modeAbove(pitchClass(pitchClassOf(first.root) - parent))
  return mode ? modeKey(first.root, mode) : null
}

function bluesKey(chords: readonly Chord[]): Key | null {
  const [first] = chords
  const last = chords.at(-1)
  if (!first || !last || !hasInterval(first.quality, 2, 4)) return null
  const above = (chord: Chord) => pitchClass(pitchClassOf(chord.root) - pitchClassOf(first.root))
  const hasDominant = (degree: number, seventh: boolean) =>
    chords.some(
      (chord) =>
        above(chord) === degree &&
        isDominant(chord.quality) &&
        (!seventh || hasInterval(chord.quality, 6, 10)),
    )
  const blues =
    hasDominant(0, true) &&
    hasDominant(5, true) &&
    hasDominant(7, false) &&
    (above(last) === 0 || above(last) === 7)
  const circled = CIRCLE_KEYS.find(
    (key) => !key.minor && pitchClassOf(key.tonic) === pitchClassOf(first.root),
  )
  return blues && circled ? spelledAsTyped(circled, chords) : null
}

const keyThroughout = (chords: readonly Chord[]): Key | null => modalKey(chords) ?? bluesKey(chords)

export function keysOfChords(chords: readonly Chord[], whole = true): KeyReading[] {
  const readings = majorMinorReadings(chords, whole)
  const key = keyThroughout(chords)
  const [best] = readings
  return key && best
    ? [
        { key, held: chords.length, score: best.score + 1 },
        ...readings.filter((reading) => !sameKey(reading.key, key)),
      ]
    : readings
}

function majorMinorReadings(chords: readonly Chord[], whole: boolean): KeyReading[] {
  return CIRCLE_KEYS.flatMap((circleKey) => {
    const key = spelledAsTyped(circleKey, chords)
    const read = readInKey(chords, key)
    const held = read.filter((reading) => reading.inKey).length
    if (held === 0) return []
    const applied = read.filter((reading) => reading.numeral?.of).length
    const score =
      2 * held +
      (isTonic(chords[0], key) ? 1 : 0) +
      (whole && isTonic(chords.at(-1), key) ? 2 : 0) +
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

interface KeyRegion {
  readonly key: Key
  readonly from: number
  readonly to: number
}

const KEY_CHANGE_COST = 3

function chordFits(chords: readonly Chord[], key: Key): number[] {
  const read = readInKey(chords, key)
  const dominant = pitchClass(pitchClassOf(key.tonic) + 7)
  return chords.map((chord, place) => {
    const reading = read[place]
    const lands =
      place > 0 &&
      isTonic(chord, key) &&
      pitchClassOf(chords[place - 1]?.root ?? chord.root) === dominant &&
      isDominant(chords[place - 1]?.quality ?? chord.quality)
    const leads =
      pitchClassOf(chord.root) === dominant &&
      isDominant(chord.quality) &&
      isTonic(chords[place + 1], key)
    return (
      (reading?.inKey ? 1 : reading?.numeral?.of ? 0.5 : -1) +
      (isTonic(chord, key) ? 1 : 0) +
      (lands || leads ? 1.5 : 0)
    )
  })
}

export function keyRegions(chords: readonly Chord[]): KeyRegion[] {
  if (chords.length === 0) return []
  const throughout = keyThroughout(chords)
  if (throughout) return [{ key: throughout, from: 0, to: chords.length }]
  const [whole] = keysOfChords(chords)
  const keys = CIRCLE_KEYS.map((circleKey) => spelledAsTyped(circleKey, chords))
  const fits = keys.map((key) => chordFits(chords, key))
  let scores = keys.map(
    (key, at) =>
      (fits[at]?.[0] ?? 0) - (whole && sameKey(key, whole.key) ? 0 : KEY_CHANGE_COST / 2),
  )
  const came: number[][] = []
  for (let place = 1; place < chords.length; place += 1) {
    const best = scores.reduce(
      (top, score, at) => (score > (scores[top] ?? -Infinity) ? at : top),
      0,
    )
    const from = keys.map((_, at) =>
      (scores[at] ?? -Infinity) >= (scores[best] ?? -Infinity) - KEY_CHANGE_COST ? at : best,
    )
    came.push(from)
    scores = keys.map((_, at) => {
      const before = from[at] ?? at
      return (
        (scores[before] ?? 0) - (before === at ? 0 : KEY_CHANGE_COST) + (fits[at]?.[place] ?? 0)
      )
    })
  }
  const path = [
    scores.reduce((top, score, at) => (score > (scores[top] ?? -Infinity) ? at : top), 0),
  ]
  for (let step = came.length - 1; step >= 0; step -= 1)
    path.unshift(came[step]?.[path[0] ?? 0] ?? path[0] ?? 0)
  const regions: KeyRegion[] = []
  path.forEach((at, place) => {
    const key = keys[at]
    const last = regions.at(-1)
    if (!key) return
    if (last && sameKey(last.key, key)) regions[regions.length - 1] = { ...last, to: place + 1 }
    else regions.push({ key, from: place, to: place + 1 })
  })
  return regions
}
