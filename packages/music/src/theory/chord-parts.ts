import {
  plainestRootSpelling,
  qualityWithIntervals,
  tableIntervalNames,
  tableSuffix,
  type ChordQuality,
} from './chord-quality'
import { seventhName, triadName } from './chord-name'
import { INTERVALS, spellsAbove, type IntervalName, type LabelledInterval } from './interval'
import { pitchClassOf, plainSpelling, type SpelledNote } from './note'
import type { PitchClass } from './pitch'
import { toneAbove, type Tone } from './tone'

export const TRIADS = ['maj', 'min', 'dim', 'aug', 'sus2', 'sus4', 'power'] as const
export type Triad = (typeof TRIADS)[number]

export const BUILT_SIZES = [5, 7, 9, 11, 13] as const
export type BuiltSize = (typeof BUILT_SIZES)[number]

export const SEVENTHS = ['minor', 'major', 'diminished'] as const
export type Seventh = (typeof SEVENTHS)[number]

export const ADDED_TONES = ['add2', 'add4', 'add6', 'add9', 'add11', 'addS11', 'add13'] as const
export type AddedTone = (typeof ADDED_TONES)[number]

export const ALTERATIONS = ['b5', 's5', 'b9', 's9', 's11', 'b13'] as const
export type Alteration = (typeof ALTERATIONS)[number]

export interface ChordParts {
  readonly triad: Triad
  readonly size: BuiltSize
  readonly seventh: Seventh
  readonly added: readonly AddedTone[]
  readonly alterations: readonly Alteration[]
  readonly noFifth?: true
  readonly noThird?: true
}

export interface BuiltChord {
  readonly root: SpelledNote
  readonly tones: readonly Tone[]
  readonly suffix: string
  readonly quality?: ChordQuality
}

const triadIntervals = (triad: Triad): readonly IntervalName[] =>
  tableIntervalNames(triad === 'power' ? 'five' : triad)
const SEVENTH_INTERVAL: Readonly<Record<Seventh, IntervalName>> = {
  minor: 'm7',
  major: 'M7',
  diminished: 'd7',
}
const ADDED_INTERVAL: Readonly<Record<AddedTone, IntervalName>> = {
  add2: 'M2',
  add4: 'P4',
  add6: 'M6',
  add9: 'M9',
  add11: 'P11',
  addS11: 'A11',
  add13: 'M13',
}
const ALTERED: Readonly<
  Record<Alteration, { readonly adds: IntervalName; readonly takes: IntervalName }>
> = {
  b5: { adds: 'd5', takes: 'P5' },
  s5: { adds: 'A5', takes: 'P5' },
  b9: { adds: 'm9', takes: 'M9' },
  s9: { adds: 'A9', takes: 'M9' },
  s11: { adds: 'A11', takes: 'P11' },
  b13: { adds: 'm13', takes: 'M13' },
}

const triadSemitones = (triad: Triad): readonly number[] =>
  triadIntervals(triad)
    .slice(1)
    .map((name) => INTERVALS[name].semitones)

const triadSuffix = (triad: Triad): string => triadName(triadSemitones(triad)).suffix

const WRITTEN_SIGNS: Readonly<Record<string, string>> = { d: '♭', m: '♭', A: '#' }

const writtenDegree = (name: IntervalName): string =>
  (WRITTEN_SIGNS[name.charAt(0)] ?? '') + name.slice(1)

export const addedNumber = (tone: AddedTone): string => writtenDegree(ADDED_INTERVAL[tone])

export const alterationSign = (alteration: Alteration): string =>
  writtenDegree(ALTERED[alteration].adds)

const addedSymbol = (tone: AddedTone): string =>
  tone === 'add6' ? addedNumber(tone) : `add${addedNumber(tone)}`

const SIZES: Readonly<Record<Triad, readonly BuiltSize[]>> = {
  maj: [5, 7, 9, 11, 13],
  min: [5, 7, 9, 11, 13],
  dim: [5, 7, 9, 11],
  aug: [5, 7, 9],
  sus2: [5, 7],
  sus4: [5, 7, 9, 13],
  power: [5],
}
export const sizesOf = (triad: Triad): readonly BuiltSize[] => SIZES[triad]

function seventhsOf(triad: Triad, size: BuiltSize): readonly Seventh[] {
  if (triad !== 'dim') return ['minor', 'major']
  return size === 7 ? ['minor', 'diminished', 'major'] : ['minor', 'diminished']
}

const TRIAD_ADDS: Readonly<Record<Triad, readonly AddedTone[]>> = {
  maj: ['add2', 'add4', 'add6', 'add9', 'add11', 'addS11'],
  min: ['add2', 'add4', 'add6', 'add9', 'add11'],
  dim: [],
  aug: ['add9'],
  sus2: ['add6'],
  sus4: ['add2', 'add6', 'add9'],
  power: [],
}

function addedOf({ triad, size }: Pick<ChordParts, 'triad' | 'size'>): readonly AddedTone[] {
  if (size === 5) return TRIAD_ADDS[triad]
  const eleventh = size === 7 && (triad === 'min' || triad === 'dim')
  const thirteenth = (triad === 'maj' && size === 7) || (triad === 'min' && size <= 9)
  return ADDED_TONES.filter(
    (tone) => (tone === 'add11' && eleventh) || (tone === 'add13' && thirteenth),
  )
}

function alterationsOf(parts: ChordParts): readonly Alteration[] {
  const plain = parts.added.length === 0
  if (parts.size === 5) return parts.triad === 'maj' && plain ? ['b5'] : []
  if (parts.triad === 'sus4') return parts.seventh === 'minor' ? ['b9'] : []
  if (parts.triad === 'min') {
    if (!plain || parts.seventh !== 'minor') return []
    return parts.size === 7 ? ['s5', 'b9', 'b13'] : parts.size === 9 ? ['s11'] : []
  }
  if (parts.triad === 'dim') {
    return plain && parts.size === 7 && parts.seventh !== 'major' ? ['b9', 'b13'] : []
  }
  if (parts.triad !== 'maj' && parts.triad !== 'aug') return []
  if (parts.seventh === 'major') return parts.triad === 'maj' ? ['b5', 's11'] : ['s11']
  const dominant = ALTERATIONS.filter((each) => each !== 's5')
  return parts.triad === 'aug' ? dominant.filter((each) => each !== 'b13') : dominant
}

const WRITTEN_ALTERATIONS: Readonly<Partial<Record<Triad, readonly Alteration[]>>> = {
  maj: ['s9'],
  aug: ['s9'],
}

const writtenAlterations = ({ triad, size, seventh }: ChordParts): readonly Alteration[] =>
  size > 5 && seventh === 'major' ? (WRITTEN_ALTERATIONS[triad] ?? []) : []

const paired =
  <T>(pairs: readonly (readonly [T, T])[]) =>
  (a: T, b: T): boolean =>
    pairs.some(([first, second]) => (first === a && second === b) || (first === b && second === a))

const clash = paired<Alteration>([
  ['b5', 's11'],
  ['s5', 'b13'],
])

const addedClash = paired<AddedTone>([
  ['add2', 'add9'],
  ['add6', 'add13'],
  ['add4', 'add11'],
  ['add4', 'addS11'],
  ['add11', 'addS11'],
])

const crosses = (tone: AddedTone, alteration: Alteration): boolean =>
  ADDED_INTERVAL[tone] === ALTERED[alteration].takes

const firstKept = <T>(list: readonly T[], clashes: (a: T, b: T) => boolean): T[] =>
  list.filter((each, i) => !list.slice(0, i).some((earlier) => clashes(earlier, each)))

const DEFAULT_SEVENTH: Seventh = 'minor'

const OMITS_FIFTH: readonly Triad[] = ['maj', 'min', 'sus2', 'sus4']

const omitsThird = (parts: ChordParts): boolean =>
  parts.noThird === true && parts.noFifth !== true && parts.triad === 'maj' && parts.size > 5

const WRITTEN_ADDS: Readonly<Partial<Record<Triad, readonly AddedTone[]>>> = {
  maj: ['add13'],
  min: ['add13'],
}

const writtenAdds = ({ triad, size }: Pick<ChordParts, 'triad' | 'size'>): readonly AddedTone[] =>
  size === 5 ? (WRITTEN_ADDS[triad] ?? []) : []

export function fitParts(parts: ChordParts): ChordParts {
  const sizes = sizesOf(parts.triad)
  const size = sizes.includes(parts.size)
    ? parts.size
    : (sizes.filter((each) => each < parts.size).at(-1) ?? 5)
  const seventh =
    size > 5 && seventhsOf(parts.triad, size).includes(parts.seventh)
      ? parts.seventh
      : DEFAULT_SEVENTH
  const adds = [
    ...addedOf({ triad: parts.triad, size }),
    ...writtenAdds({ triad: parts.triad, size }),
  ]
  const added = firstKept(
    ADDED_TONES.filter((each) => parts.added.includes(each) && adds.includes(each)),
    addedClash,
  )
  const noFifth = parts.noFifth === true && OMITS_FIFTH.includes(parts.triad)
  const fitted = { triad: parts.triad, size, seventh, added, alterations: [] }
  const offered = [...alterationsOf(fitted), ...writtenAlterations(fitted)].filter(
    (each) => !(noFifth && (each === 'b5' || each === 's5')),
  )
  const alterations = firstKept(
    ALTERATIONS.filter((each) => parts.alterations.includes(each) && offered.includes(each)),
    clash,
  )
  return {
    ...fitted,
    alterations: alterations.filter((each) => !added.some((tone) => crosses(tone, each))),
    ...(noFifth ? { noFifth: true } : {}),
    ...(omitsThird(parts) ? { noThird: true } : {}),
  }
}

export function builtIntervals(parts: ChordParts): LabelledInterval[] {
  const names = new Set<IntervalName>(triadIntervals(parts.triad))
  if (parts.size > 5) {
    const major3rd = names.has('M3')
    names.add(SEVENTH_INTERVAL[parts.seventh])
    if (parts.size >= 9) names.add('M9')
    if (parts.size >= 11 && parts.triad !== 'sus4' && !(parts.size === 13 && major3rd)) {
      names.add('P11')
    }
    if (parts.size === 13) names.add('M13')
  }
  for (const alteration of parts.alterations) {
    names.delete(ALTERED[alteration].takes)
    names.add(ALTERED[alteration].adds)
  }
  for (const tone of parts.added) names.add(ADDED_INTERVAL[tone])
  if (parts.noFifth) names.delete('P5')
  if (parts.noThird) names.delete('M3')
  return [...names].map((name) => INTERVALS[name]).sort((a, b) => a.semitones - b.semitones)
}

export function highestNatural(parts: ChordParts): 7 | 9 | 11 | 13 {
  const has = (alteration: Alteration) => parts.alterations.includes(alteration)
  if (parts.size === 13 && !has('b13')) return 13
  if (parts.size === 11 && !has('s11')) return 11
  if (parts.size >= 9 && !has('b9') && !has('s9')) return 9
  return 7
}

const SIX: Readonly<Partial<Record<Triad, { readonly lead: string; readonly trail: string }>>> = {
  maj: { lead: '', trail: '' },
  min: { lead: 'm', trail: '' },
  sus2: { lead: '', trail: 'sus2' },
  sus4: { lead: '', trail: 'sus4' },
}

function withAddedTones(name: string, tones: readonly AddedTone[]): string {
  const [only, ...more] = tones.map(addedSymbol)
  if (only === undefined) return name
  return name === '' && more.length === 0 ? only : `${name}(${[only, ...more].join(',')})`
}

function triadRuleSuffix(parts: ChordParts): string {
  if (parts.alterations.length > 0) {
    const signs = parts.alterations.map(alterationSign).join(',')
    return `${triadSuffix(parts.triad)}(${signs})`
  }
  const six = parts.added.includes('add6') ? SIX[parts.triad] : undefined
  if (!six) return withAddedTones(triadSuffix(parts.triad), parts.added)
  const sixNine = parts.added.includes('add9')
  return withAddedTones(
    `${six.lead}${sixNine ? '6/9' : '6'}${six.trail}`,
    parts.added.filter((tone) => tone !== 'add6' && !(sixNine && tone === 'add9')),
  )
}

const RAISED_FIFTH = '#5'

function alteredSuffix(parts: ChordParts, trail: string): { trail: string; altered: string } {
  const raisedFifth = trail === RAISED_FIFTH
  const signs = parts.alterations.map(alterationSign)
  if (raisedFifth) signs.splice(parts.alterations.includes('b5') ? 1 : 0, 0, RAISED_FIFTH)
  const own = raisedFifth ? '' : trail
  if (signs.length < 2) return { trail: own, altered: signs.join('') }
  return { trail: own, altered: `(${signs.join(',')})` }
}

function leavingOut(suffix: string, omitted: 'omit3' | 'omit5'): string {
  if (suffix === '') return omitted
  return suffix.endsWith(')') ? `${suffix.slice(0, -1)},${omitted})` : `${suffix}(${omitted})`
}

function ruleSuffix(parts: ChordParts): string {
  const suffix = fullSuffix(parts)
  if (parts.noThird) return leavingOut(suffix, 'omit3')
  return parts.noFifth ? leavingOut(suffix, 'omit5') : suffix
}

function fullSuffix(parts: ChordParts): string {
  if (parts.size === 5) return triadRuleSuffix(parts)
  const named = seventhName([...triadSemitones(parts.triad), semitonesOf(parts.seventh)])
  const { trail, altered } = alteredSuffix(parts, named.trail)
  return withAddedTones(`${named.lead}${highestNatural(parts)}${trail}${altered}`, parts.added)
}

const semitonesOf = (seventh: Seventh): number => INTERVALS[SEVENTH_INTERVAL[seventh]].semitones

const STACKED_NINTHS: ReadonlyMap<
  number | undefined,
  Pick<ChordParts, 'size' | 'alterations'>
> = new Map([
  [undefined, { size: 7, alterations: [] }],
  [INTERVALS.M9.semitones, { size: 9, alterations: [] }],
  [INTERVALS.m9.semitones, { size: 7, alterations: ['b9'] }],
  [INTERVALS.A9.semitones, { size: 7, alterations: ['s9'] }],
])

export function partsOfThirds(tones: readonly { readonly semitones: number }[]): ChordParts {
  const [, third, fifth, top, ninth] = tones.map((tone) => tone.semitones)
  const triad = TRIADS.find((each) => triadSemitones(each).join() === [third, fifth].join())
  const seventh = SEVENTHS.find((each) => semitonesOf(each) === top)
  const above = STACKED_NINTHS.get(ninth)
  if (!triad || !above || (top !== undefined && !seventh))
    throw new RangeError(`No chord is named by ${[third, fifth, top, ninth].join(' ')}`)
  return seventh
    ? { triad, seventh, added: [], ...above }
    : { triad, size: 5, seventh: DEFAULT_SEVENTH, added: [], alterations: [] }
}

export function partsSuffix(parts: ChordParts): string {
  const quality = qualityWithIntervals(builtIntervals(parts))
  return quality ? tableSuffix(quality) : ruleSuffix(parts)
}

const onTheirLetters = (root: SpelledNote, intervals: readonly LabelledInterval[]): boolean =>
  intervals.every((interval) => spellsAbove(root, interval))

export function buildChord(given: SpelledNote, parts: ChordParts): BuiltChord {
  const intervals = builtIntervals(parts)
  const quality = qualityWithIntervals(intervals)
  const root = onTheirLetters(given, intervals)
    ? given
    : plainSpelling(pitchClassOf(given), given.accidental < 0)
  return {
    root,
    tones: intervals.map((interval) => toneAbove(root, interval)),
    suffix: quality ? tableSuffix(quality) : ruleSuffix(parts),
    ...(quality ? { quality } : {}),
  }
}

export const builtRootSpelling = (pc: PitchClass, parts: ChordParts): SpelledNote =>
  plainestRootSpelling(pc, builtIntervals(parts))

const intervalsKey = (parts: ChordParts): string =>
  builtIntervals(parts)
    .map((interval) => interval.semitones)
    .join(' ')

const subsetsOf = <T>(list: readonly T[]): T[][] =>
  list
    .reduce<T[][]>(
      (subsets, each) => [...subsets, ...subsets.map((subset) => [...subset, each])],
      [[]],
    )
    .sort((a, b) => a.length - b.length)

export const CHORD_PARTS: readonly ChordParts[] = (() => {
  const all = TRIADS.flatMap((triad) =>
    sizesOf(triad).flatMap((size) =>
      (size === 5 ? [DEFAULT_SEVENTH] : seventhsOf(triad, size)).flatMap((seventh) => {
        const parts: ChordParts = { triad, size, seventh, added: [], alterations: [] }
        return subsetsOf(addedOf(parts)).flatMap((added) =>
          subsetsOf(alterationsOf(parts)).map((alterations) =>
            fitParts({ ...parts, added, alterations }),
          ),
        )
      }),
    ),
  )
  const best = new Map<string, ChordParts>()
  for (const parts of all) {
    const key = intervalsKey(parts)
    const kept = best.get(key)
    if (!kept || parts.added.length < kept.added.length) best.set(key, parts)
  }
  return all.filter((parts) => best.get(intervalsKey(parts)) === parts)
})()

const BY_INTERVALS = new Map(CHORD_PARTS.map((parts) => [intervalsKey(parts), parts] as const))

export const builderParts = (parts: ChordParts): ChordParts =>
  BY_INTERVALS.get(intervalsKey(parts)) ?? parts

export function partsOf(quality: ChordQuality): ChordParts {
  const parts = CHORD_PARTS.find((each) => qualityWithIntervals(builtIntervals(each)) === quality)
  if (!parts) throw new RangeError(`No parts build ${quality}`)
  return parts
}
