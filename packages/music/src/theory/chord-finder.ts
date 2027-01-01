import { writtenSymbol } from './chord'
import {
  buildChord,
  builtRootSpelling,
  CHORD_PARTS,
  highestNatural,
  type AddedTone,
  type BuiltChord,
  type ChordParts,
} from './chord-parts'
import { keySignature, type Key } from './key'
import {
  isAccidental,
  LETTERS,
  letterIndex,
  note,
  pitchClassOf,
  plainRoot,
  plainSpelling,
  type SpelledNote,
  sameNote,
} from './note'
import { midi, pitchClass, type Midi, type PitchClass } from './pitch'
import { MOST_INVERSIONS } from './inversion'
import { keyTones, spellInKey } from './scale'
import { TWO_HANDS_FROM_TONES, type ChordRole, type Tone } from './tone'

const LEFT_OUT = ['3rd', '5th', '9th', '11th'] as const satisfies readonly ChordRole[]
export type LeftOut = (typeof LEFT_OUT)[number]

export interface FoundChord {
  readonly chord: BuiltChord
  readonly parts: ChordParts
  readonly bass?: SpelledNote
  readonly symbol: string
  readonly leftOut: readonly LeftOut[]
  readonly inversion?: number
}

const shapeKey = (semitones: readonly number[]): string =>
  [...new Set(semitones.map((each) => pitchClass(each)))].sort((a, b) => a - b).join(' ')

const PLAIN: Readonly<Record<LeftOut, string>> = {
  '3rd': '3',
  '5th': '5',
  '9th': '9',
  '11th': '11',
}
const isPlain = (tone: Tone, role: LeftOut) => tone.role === role && tone.degree === PLAIN[role]

const isSixNine = (parts: ChordParts): boolean =>
  parts.triad !== 'sus4' &&
  parts.added.length === 2 &&
  parts.added.includes('add6') &&
  parts.added.includes('add9')

const looselySuspended = (parts: ChordParts): boolean =>
  parts.triad === 'sus2' || (parts.triad === 'sus4' && parts.seventh !== 'minor')

function leavable(parts: ChordParts, tones: readonly Tone[]): LeftOut[] {
  if (looselySuspended(parts)) return []
  const has = (role: LeftOut) => tones.some((tone) => isPlain(tone, role))
  const top = parts.size === 5 ? 5 : highestNatural(parts)
  const rules: Readonly<Record<LeftOut, boolean>> = {
    '3rd':
      parts.size === 7 &&
      parts.triad === 'maj' &&
      parts.alterations.length === 0 &&
      parts.added.length === 0,
    '5th': parts.size >= 7 || isSixNine(parts),
    '9th': top >= 11 && !(top === 11 && parts.triad === 'maj'),
    '11th': top === 13,
  }
  return LEFT_OUT.filter((role) => rules[role] && has(role))
}

const waysToLeaveOut = (roles: readonly LeftOut[]): LeftOut[][] =>
  roles
    .reduce<LeftOut[][]>((ways, role) => [...ways, ...ways.map((way) => [...way, role])], [[]])
    .filter((way) => !(way.includes('3rd') && way.includes('5th')))

const FEWEST_TONES = 3

interface Shape {
  readonly parts: ChordParts
  readonly leftOut: readonly LeftOut[]
}

const ELEVENTH = 17

const playsItsEleventh = (parts: ChordParts): boolean =>
  parts.triad === 'maj' &&
  parts.size === 13 &&
  parts.alterations.length === 0 &&
  parts.added.length === 0

const namesAnAddedNinth = (parts: ChordParts): boolean => parts.alterations.includes('s5')

const SHAPES = CHORD_PARTS.filter((parts) => !namesAnAddedNinth(parts)).reduce((byKey, parts) => {
  const tones = buildChord(note('C'), parts).tones
  const add = (semitones: readonly number[], shape: Shape) => {
    const key = shapeKey(semitones)
    byKey.set(key, [...(byKey.get(key) ?? []), shape])
  }
  for (const leftOut of waysToLeaveOut(leavable(parts, tones))) {
    const kept = tones.filter((tone) => !leftOut.some((role) => isPlain(tone, role)))
    if (kept.length < FEWEST_TONES) continue
    const semitones = kept.map((tone) => tone.semitones)
    add(semitones, { parts, leftOut })
    if (playsItsEleventh(parts) && leftOut.every((role) => role === '5th')) {
      add([...semitones, ELEVENTH], { parts, leftOut })
    }
  }
  return byKey
}, new Map<string, Shape[]>())

const flatFiveOverTensions = (parts: ChordParts): boolean =>
  parts.size >= 9 && parts.alterations.includes('b5')

const addsOverSeventh = (parts: ChordParts): boolean => parts.size >= 7 && parts.added.length > 0

const isNinth = (tone: AddedTone): boolean => tone === 'add9' || tone === 'add2'

const standsOn = (bass: Tone): boolean =>
  bass.role === '3rd' || bass.role === '5th' || bass.role === '7th' || bass.degree === '6'

function plainInversion({ parts, leftOut }: Shape, bass: Tone): boolean {
  const triadic = parts.triad === 'maj' || parts.triad === 'min'
  const added = parts.added.every(
    (tone) => triadic && (tone === 'add6' || (parts.size === 5 && isNinth(tone))),
  )
  const whole =
    leftOut.length === 0 ||
    (leftOut.length === 1 &&
      leftOut[0] === '5th' &&
      triadic &&
      parts.seventh === 'minor' &&
      (bass.role === '3rd' || bass.role === '7th'))
  const suspended = parts.triad === 'sus2' || parts.triad === 'sus4'
  const diminishedMajor = parts.triad === 'dim' && parts.seventh === 'major'
  return standsOn(bass) && added && whole && !(suspended && parts.size >= 7) && !diminishedMajor
}

const bassSpelling = (bass: SpelledNote, key: Key | undefined): SpelledNote =>
  plainRoot(bass) === bass ? bass : key ? spellInKey(pitchClassOf(bass), key) : plainRoot(bass)

interface Reading extends FoundChord {
  readonly voicedAs: number
  readonly foreign: boolean
  readonly rootless?: true
}

const FEWEST_ROOTLESS_TONES = 4
const EXTENDED_FROM = 9

function rootlessReadings(keys: readonly Midi[], key: Key | undefined): Reading[] {
  const pcs = new Set(keys.map((each) => pitchClass(each)))
  if (pcs.size < FEWEST_ROOTLESS_TONES) return []
  const lowest = Math.min(...keys)
  return Array.from({ length: 12 }, (_, at) => pitchClass(at))
    .filter((rootPc) => !pcs.has(rootPc))
    .flatMap((rootPc) => {
      const below = lowest - (pitchClass(pitchClass(lowest) - rootPc) || 12)
      if (below < 0) return []
      return readingsOn(rootPc, [midi(below), ...keys], key)
        .filter(
          (reading) =>
            reading.leftOut.every((role) => role === '5th') &&
            !reading.bass &&
            reading.parts.size >= EXTENDED_FROM &&
            alterationCount(reading.parts) === 0,
        )
        .map((reading): Reading => ({ ...reading, rootless: true }))
    })
}

function readingsOn(rootPc: PitchClass, keys: readonly Midi[], key: Key | undefined): Reading[] {
  const pcs = [...new Set(keys.map((each) => pitchClass(each)))]
  const bassPc = pitchClass(Math.min(...keys))
  const shapes = SHAPES.get(shapeKey(pcs.map((pc) => pc - rootPc))) ?? []
  return shapes.flatMap((shape) => {
    const chord = spelledChord(rootPc, shape.parts, key)
    const bassAt = chord.tones.findIndex((tone) => tone.pitchClass === bassPc)
    const bassTone = chord.tones[bassAt]
    if (rootPc !== bassPc && !(bassTone && plainInversion(shape, bassTone))) return []
    const bass = rootPc === bassPc || !bassTone ? undefined : bassSpelling(bassTone.note, key)
    return [
      {
        chord,
        parts: shape.parts,
        ...(bass ? { bass } : {}),
        symbol: writtenSymbol(chord, bass),
        leftOut: shape.leftOut,
        ...(bassAt >= 0 && bassAt <= MOST_INVERSIONS && chord.tones.length < TWO_HANDS_FROM_TONES
          ? { inversion: bassAt }
          : {}),
        voicedAs: voicing(shape.parts, rootKeyOf(rootPc, keys), keys),
        foreign: false,
      },
    ]
  })
}

const rootKeyOf = (rootPc: PitchClass, keys: readonly Midi[]): number =>
  Math.min(...keys.filter((each) => pitchClass(each) === rootPc))

const overForeignBass = (parts: ChordParts): boolean =>
  (parts.triad === 'maj' || parts.triad === 'min') &&
  parts.alterations.length === 0 &&
  (parts.size === 7
    ? parts.added.length === 0
    : parts.size === 5 &&
      parts.added.length <= 1 &&
      parts.added.every((tone) => tone === 'add6' || isNinth(tone)))

const foreignBassSpelling = (pc: PitchClass, chord: BuiltChord, parts: ChordParts): SpelledNote =>
  plainSpelling(pc, keySignature({ tonic: chord.root, minor: parts.triad === 'min' }) >= 0)

function foreignReadings(keys: readonly Midi[], key: Key | undefined): Reading[] {
  const lowest = Math.min(...keys)
  const bassPc = pitchClass(lowest)
  const above = keys.filter((each) => each !== lowest)
  if (above.some((each) => pitchClass(each) === bassPc)) return []
  const pcs = [...new Set(above.map((each) => pitchClass(each)))]
  if (pcs.length < FEWEST_TONES) return []
  return pcs.flatMap((rootPc) =>
    (SHAPES.get(shapeKey(pcs.map((pc) => pc - rootPc))) ?? [])
      .filter((shape) => shape.leftOut.length === 0 && overForeignBass(shape.parts))
      .map((shape): Reading => {
        const chord = spelledChord(rootPc, shape.parts, key)
        const bass = key ? spellInKey(bassPc, key) : foreignBassSpelling(bassPc, chord, shape.parts)
        return {
          chord,
          parts: shape.parts,
          bass,
          symbol: writtenSymbol(chord, bass),
          leftOut: [],
          voicedAs: voicing(shape.parts, rootKeyOf(rootPc, above), above),
          foreign: true,
        }
      }),
  )
}

const isWeak = ({ parts, leftOut }: Reading): boolean => {
  const noThird = parts.triad === 'sus2' || parts.triad === 'sus4' || parts.triad === 'power'
  const sevenSus = parts.triad === 'sus4' && parts.size >= 7 && parts.seventh === 'minor'
  return noThird && !(sevenSus && leftOut.length === 0)
}

const invertsAddedNinth = ({ parts, bass, foreign }: Reading): boolean =>
  bass !== undefined && !foreign && parts.added.some(isNinth)

const isStretched = (reading: Reading): boolean =>
  reading.leftOut.length > 0 || (isWeak(reading) && reading.parts.added.length > 0)

const alterationCount = (parts: ChordParts): number =>
  parts.alterations.length + (parts.triad === 'aug' && parts.size > 5 ? 1 : 0)

const suspendedWithoutFifth = ({ parts, leftOut }: Reading): boolean =>
  (parts.triad === 'sus4' || parts.triad === 'sus2') && leftOut.length === 1 && leftOut[0] === '5th'

const worthShowing = (reading: Reading): boolean =>
  (reading.leftOut.length === 0 || suspendedWithoutFifth(reading) || reading.rootless === true) &&
  alterationCount(reading.parts) <= 1

const MOST_READINGS = 3

const isDiminishedSeventh = (parts: ChordParts): boolean =>
  parts.triad === 'dim' && parts.seventh === 'diminished' && parts.size === 7

function leadingTone(key: Key): SpelledNote {
  const letter = LETTERS[(letterIndex(key.tonic.letter) + 6) % 7] ?? 'B'
  const wanted = (pitchClassOf(key.tonic) + 11) % 12
  const offset = ((wanted - pitchClassOf(note(letter)) + 18) % 12) - 6
  return isAccidental(offset) ? note(letter, offset) : note(letter)
}

function leadingSeventh(
  readings: readonly Reading[],
  key: Key,
): { from: Reading; reading: Reading } | undefined {
  const [first] = readings
  if (!first || !isDiminishedSeventh(first.parts)) return undefined
  const root = leadingTone(key)
  const from = readings.find(
    (each) =>
      isDiminishedSeventh(each.parts) &&
      !each.foreign &&
      pitchClassOf(each.chord.root) === pitchClassOf(root),
  )
  if (!from) return undefined
  const chord = buildChord(root, from.parts)
  return { from, reading: { ...from, chord, symbol: writtenSymbol(chord, from.bass) } }
}

function impliedByDyad(keys: readonly Midi[], pcs: readonly PitchClass[]): Midi[] | undefined {
  const lowest = Math.min(...keys)
  const highest = Math.max(...keys)
  const [low = 0, high = 0] = [pitchClass(lowest), ...pcs.filter((pc) => pc !== pitchClass(lowest))]
  const interval = pitchClass(high - low)
  if (lowest < 4 || highest > 120) return undefined
  if (interval === 3 || interval === 4) return [...keys, midi(lowest + 7)]
  if (interval === 8 || interval === 9) return [...keys, midi(highest + 7)]
  if (interval === 6) return [midi(lowest - 4), ...keys]
  return undefined
}

function dyadChords(keys: readonly Midi[], pcs: readonly PitchClass[], key?: Key): FoundChord[] {
  const implied = impliedByDyad(keys, pcs)
  const [first] = implied ? nameChords(implied, key) : []
  return first ? [{ ...first, leftOut: ['5th'] }] : []
}

function clusterChords(keys: readonly Midi[], key?: Key): FoundChord[] {
  if (Math.max(...keys) > 120) return []
  for (const each of [...keys].sort((a, b) => a - b)) {
    const [first] = namedChords([...keys, midi(each + 7)], key)
    if (
      first &&
      pitchClassOf(first.chord.root) === pitchClass(each) &&
      first.parts.added.length > 0
    )
      return [{ ...first, leftOut: ['5th'] }]
  }
  return []
}

export function nameChords(keys: readonly Midi[], key?: Key): FoundChord[] {
  const pcs = [...new Set(keys.map((each) => pitchClass(each)))]
  if (pcs.length === 2) return dyadChords(keys, pcs, key)
  const named = namedChords(keys, key)
  return named.length === 0 && pcs.length === FEWEST_TONES ? clusterChords(keys, key) : named
}

function namedChords(keys: readonly Midi[], key?: Key): FoundChord[] {
  const pcs = [...new Set(keys.map((each) => pitchClass(each)))]
  if (pcs.length < FEWEST_TONES) return []
  const found = [
    ...pcs.flatMap((rootPc) => readingsOn(rootPc, keys, key)),
    ...foreignReadings(keys, key),
    ...rootlessReadings(keys, key),
  ]
  const rank = (each: Reading) => [
    flatFiveOverTensions(each.parts) ? 1 : 0,
    addsOverSeventh(each.parts) ? 1 : 0,
    each.leftOut.length,
    each.voicedAs,
    each.chord.quality ? 0 : 1,
    each.chord.tones.length,
  ]
  const ranked = found.sort((a, b) => {
    const [ra, rb] = [rank(a), rank(b)]
    const at = ra.findIndex((value, i) => value !== rb[i])
    return at < 0 ? 0 : (ra[at] ?? 0) - (rb[at] ?? 0)
  })
  const best = ranked.find((each) => !each.bass && !each.rootless)
  const foreignFirst = best !== undefined && isWeak(best)
  const ninthFirst = best !== undefined && isStretched(best)
  const group = (each: Reading) =>
    ninthFirst && invertsAddedNinth(each)
      ? 0
      : each.rootless
        ? 4
        : each.foreign
          ? foreignFirst
            ? 0
            : 3
          : each.bass
            ? 2
            : 1
  const placed = ranked.toSorted(
    (a, b) =>
      group(a) - group(b) ||
      (a.foreign && b.foreign ? a.chord.tones.length - b.chord.tones.length : 0),
  )
  const sameChord = (a: Reading, b: Reading) =>
    a.symbol === b.symbol ||
    (sameNote(a.chord.root, b.chord.root) &&
      a.bass?.letter === b.bass?.letter &&
      a.bass?.accidental === b.bass?.accidental &&
      a.parts.triad === b.parts.triad &&
      a.parts.size === b.parts.size &&
      octaveTones(a.parts) === octaveTones(b.parts))
  const leading = key && leadingSeventh(placed, key)
  if (leading) placed.splice(placed.indexOf(leading.from), 1, leading.reading)
  if (leading) placed.unshift(...placed.splice(placed.indexOf(leading.reading), 1))
  const plain = placed.find((each) => !each.rootless)
  const altered = plain !== undefined && alterationCount(plain.parts) > 0
  const [first, ...others] = placed
    .filter((each) => altered || !each.rootless)
    .filter((each, i) => placed.findIndex((other) => sameChord(other, each)) === i)
  if (!first) return []
  return [first, ...others.filter(worthShowing)]
    .slice(0, MOST_READINGS)
    .map(({ voicedAs: _voicedAs, foreign: _foreign, rootless: _rootless, ...chord }) => chord)
}

const OCTAVE_OF: Readonly<Record<AddedTone, AddedTone>> = {
  add2: 'add9',
  add9: 'add9',
  add4: 'add11',
  add11: 'add11',
  add6: 'add6',
  addS11: 'addS11',
  add13: 'add13',
}

const octaveTones = (parts: ChordParts): string =>
  parts.added
    .map((tone) => OCTAVE_OF[tone])
    .toSorted()
    .join(' ')

function voicing(parts: ChordParts, rootKey: number, keys: readonly Midi[]): number {
  const SEMITONES: Partial<Record<AddedTone, number>> = { add2: 2, add9: 2, add4: 5, add11: 5 }
  return parts.added.filter((tone) => {
    const above = SEMITONES[tone]
    if (above === undefined || (tone === 'add9' && isSixNine(parts))) return false
    const close = keys.some((key) => key - rootKey === above)
    return (tone === 'add2' || tone === 'add4') !== close
  }).length
}

function spelledChord(rootPc: PitchClass, parts: ChordParts, key: Key | undefined): BuiltChord {
  const own = buildChord(builtRootSpelling(rootPc, parts), parts)
  const keyRoot = key && keyTones(key).find((tone) => tone.pitchClass === rootPc)?.note
  if (!keyRoot) return own
  return buildChord(keyRoot, parts)
}

export const NAMING_LEVELS = ['beginner', 'advanced'] as const
export type NamingLevel = (typeof NAMING_LEVELS)[number]

const BEGINNER_MOST = 4
const SIZE_DIFFICULTY: Readonly<Record<ChordParts['size'], number>> = {
  5: 1,
  7: 2,
  9: 3,
  11: 4,
  13: 4,
}

const chordDifficulty = (found: FoundChord): number =>
  SIZE_DIFFICULTY[found.parts.size] +
  found.parts.added.length +
  2 * found.parts.alterations.length +
  (found.parts.triad === 'maj' || found.parts.triad === 'min' ? 0 : 1) +
  (found.bass ? 3 : 0) +
  found.leftOut.length

export function readingsFor(readings: readonly FoundChord[], level: NamingLevel): FoundChord[] {
  if (level === 'advanced') return [...readings]
  const [first, ...others] = readings
  return first ? [first, ...others.filter((each) => chordDifficulty(each) <= BEGINNER_MOST)] : []
}
