import type { InBothLanguages, Language } from './language'
import rows from './data/chord-qualities.json'
import { INTERVALS, isIntervalName, type IntervalName, type LabelledInterval } from './interval'
import { plainSpelling, rootSpelling, type SpelledNote } from './note'
import type { PitchClass } from './pitch'
import { toneAbove } from './tone'

export const CHORD_FAMILIES = ['tri', 'six', 'sev', 'nin', 'alt'] as const
export type ChordFamily = (typeof CHORD_FAMILIES)[number]

interface QualityEntry {
  readonly family: ChordFamily
  readonly suffix: string
  readonly aliases: readonly string[]
  readonly intervals: readonly IntervalName[]
  readonly tensions: readonly IntervalName[]
  readonly name: InBothLanguages
}

export type ChordQuality = string

const isFamily = (value: string): value is ChordFamily =>
  CHORD_FAMILIES.some((family) => family === value)

function intervalNamed(name: string, quality: string): IntervalName {
  if (!isIntervalName(name)) throw new Error(`Chord quality "${quality}": no interval "${name}"`)
  return name
}

const QUALITIES: ReadonlyMap<ChordQuality, QualityEntry> = new Map(
  rows.map((row) => {
    if (!isFamily(row.family))
      throw new Error(`Chord quality "${row.id}": no family "${row.family}"`)
    return [
      row.id,
      {
        family: row.family,
        suffix: row.suffix,
        aliases: row.aliases,
        intervals: row.intervals.map((name) => intervalNamed(name, row.id)),
        tensions: (row.tensions ?? []).map((name) => intervalNamed(name, row.id)),
        name: row.name,
      },
    ]
  }),
)

export const CHORD_QUALITIES: readonly ChordQuality[] = [...QUALITIES.keys()]

function entry(quality: ChordQuality): QualityEntry {
  const found = QUALITIES.get(quality)
  if (!found) throw new Error(`No chord quality "${quality}"`)
  return found
}

function qualityOf(quality: ChordQuality) {
  const found = QUALITIES.get(quality)
  if (!found) throw new Error(`No chord quality "${quality}"`)
  return found
}

export const qualityName = (quality: ChordQuality, locale: Language): string =>
  qualityOf(quality).name[locale]

export const availableTensions = (quality: ChordQuality): readonly LabelledInterval[] =>
  (QUALITIES.get(quality)?.tensions ?? []).map((name) => INTERVALS[name])

export const TENSION_CHORDS: readonly ChordQuality[] = CHORD_QUALITIES.filter(
  (quality) => entry(quality).tensions.length > 0,
)

export const chordFamily = (quality: ChordQuality): ChordFamily => entry(quality).family

export const tableSuffix = (quality: ChordQuality): string => entry(quality).suffix

export const qualitySpellings = (quality: ChordQuality): readonly string[] => [
  entry(quality).suffix,
  ...entry(quality).aliases,
]

export const qualitiesIn = (family: ChordFamily): readonly ChordQuality[] =>
  CHORD_QUALITIES.filter((quality) => chordFamily(quality) === family)

export const tableIntervalNames = (quality: ChordQuality): readonly IntervalName[] =>
  entry(quality).intervals

export const tableIntervals = (quality: ChordQuality): readonly LabelledInterval[] =>
  tableIntervalNames(quality).map((name) => INTERVALS[name])

export const qualityWithIntervals = (
  intervals: readonly { readonly semitones: number }[],
): ChordQuality | undefined =>
  CHORD_QUALITIES.find((quality) => {
    const own = entry(quality).intervals
    return (
      own.length === intervals.length &&
      own.every((name, i) => INTERVALS[name].semitones === intervals[i]?.semitones)
    )
  })

export function plainestRootSpelling(
  pc: PitchClass,
  intervals: readonly LabelledInterval[],
): SpelledNote {
  const leaning = rootSpelling(
    pc,
    intervals.some(({ degree }) => degree === '♭3' || degree === '♭9'),
  )
  const other = plainSpelling(pc, leaning.accidental < 0)
  return plainness(other, intervals) < plainness(leaning, intervals) ? other : leaning
}

function plainness(root: SpelledNote, intervals: readonly LabelledInterval[]): number {
  const accidentals = intervals.map((interval) =>
    Math.abs(toneAbove(root, interval).note.accidental),
  )
  return accidentals.some((count) => count > 1)
    ? Number.POSITIVE_INFINITY
    : accidentals.reduce((sum, count) => sum + count, 0)
}
