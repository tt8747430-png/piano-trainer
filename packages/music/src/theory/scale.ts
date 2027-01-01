import type { InBothLanguages, Language } from './language'
import rows from './data/scales.json'
import { INTERVALS, isIntervalName, spellAbove, type IntervalName, type Interval } from './interval'
import { isWrittenKey, keyPrefersSharps, keySignature, signatureKey, type Key } from './key'
import { note, pitchClassOf, plainSpelling, rootSpelling, sameNote, type SpelledNote } from './note'
import { pitchClass, type PitchClass } from './pitch'
import { toneAbove, type Tone } from './tone'

export const SCALE_FAMILIES = ['keys', 'modes', 'blues', 'symmetric', 'other'] as const
type ScaleFamily = (typeof SCALE_FAMILIES)[number]

export type ScaleKind = string

interface BlueNote {
  readonly blue: readonly [IntervalName, IntervalName]
}
type ScaleInterval = IntervalName | BlueNote

interface Related {
  readonly kind: ScaleKind
  readonly degree: number
  readonly relation: 'relative' | 'parent'
}

interface ScaleEntry {
  readonly family: ScaleFamily
  readonly intervals: readonly ScaleInterval[]
  readonly minor: boolean
  readonly fingering?: string
  readonly thumbOffBlack?: string
  readonly related?: Related
  readonly writtenIn?: 'plain' | number
  readonly noChords?: true
  readonly characteristic?: number
  readonly name: InBothLanguages
  readonly nameAfterRoot: InBothLanguages
}

function fail(kind: string, problem: string): never {
  throw new Error(`Scale "${kind}": ${problem}`)
}

const isFamily = (value: string): value is ScaleFamily =>
  SCALE_FAMILIES.some((family) => family === value)

function intervalOf(
  kind: string,
  value: string | { readonly blue: readonly string[] },
): ScaleInterval {
  const named = (name: string | undefined): IntervalName =>
    name !== undefined && isIntervalName(name) ? name : fail(kind, `no interval "${name}"`)
  if (typeof value === 'string') return named(value)
  const [plain, blue, ...rest] = value.blue
  if (rest.length > 0) fail(kind, 'a blue note names two intervals')
  return { blue: [named(plain), named(blue)] }
}

function relatedOf(
  kind: string,
  related:
    { readonly kind: string; readonly degree: number; readonly relation: string } | undefined,
): Related | undefined {
  if (!related) return undefined
  if (related.relation !== 'relative' && related.relation !== 'parent')
    fail(kind, `no relation "${related.relation}"`)
  return { kind: related.kind, degree: related.degree, relation: related.relation }
}

const SCALES: ReadonlyMap<ScaleKind, ScaleEntry> = new Map(
  rows.map((row): [ScaleKind, ScaleEntry] => {
    if (!isFamily(row.family)) fail(row.id, `no family "${row.family}"`)
    const written = 'writtenIn' in row ? row.writtenIn : undefined
    if (written !== undefined && written !== 'plain' && typeof written !== 'number')
      fail(row.id, `cannot be written in "${written}"`)
    const related = relatedOf(row.id, 'related' in row ? row.related : undefined)
    return [
      row.id,
      {
        family: row.family,
        intervals: row.intervals.map((each) => intervalOf(row.id, each)),
        minor: row.minor,
        ...('fingering' in row ? { fingering: row.fingering } : {}),
        ...('thumbOffBlack' in row ? { thumbOffBlack: row.thumbOffBlack } : {}),
        ...(related ? { related } : {}),
        ...(written === undefined ? {} : { writtenIn: written }),
        ...('noChords' in row && row.noChords ? { noChords: true as const } : {}),
        ...('characteristic' in row ? { characteristic: row.characteristic } : {}),
        name: row.name,
        nameAfterRoot: row.nameAfterRoot,
      },
    ]
  }),
)

export const SCALE_KINDS: readonly ScaleKind[] = [...SCALES.keys()]

for (const [kind, { related }] of SCALES)
  if (related && !SCALES.has(related.kind)) fail(kind, `no related scale "${related.kind}"`)

function entry(kind: ScaleKind): ScaleEntry {
  return SCALES.get(kind) ?? fail(kind, 'no such scale')
}

export const scaleFingeringTable = (kind: ScaleKind): string | undefined =>
  SCALES.get(kind)?.fingering

export const scaleThumbOffBlack = (kind: ScaleKind): string | undefined =>
  SCALES.get(kind)?.thumbOffBlack

export const scaleKindName = (kind: ScaleKind, locale: Language): string => entry(kind).name[locale]

export const scaleNameAfterRoot = (kind: ScaleKind, locale: Language): string =>
  entry(kind).nameAfterRoot[locale]

const scaleFamily = (kind: ScaleKind): ScaleFamily => entry(kind).family

export const scaleKindsIn = (family: ScaleFamily): readonly ScaleKind[] =>
  SCALE_KINDS.filter((kind) => scaleFamily(kind) === family)

const isMinorScale = (kind: ScaleKind): boolean => entry(kind).minor

export const keyMode = (kind: ScaleKind): 'major' | 'minor' | null =>
  scaleFamily(kind) === 'keys' ? (isMinorScale(kind) ? 'minor' : 'major') : null

const plainInterval = (interval: ScaleInterval): IntervalName =>
  typeof interval === 'string' ? interval : interval.blue[0]

export const scaleIntervals = (kind: ScaleKind): readonly Interval[] =>
  entry(kind).intervals.map((interval) => INTERVALS[plainInterval(interval)])

const MAJOR_STEPS: ReadonlySet<number> = new Set(
  scaleIntervals('major').map((each) => each.semitones),
)

export const inMajor = (semitones: number): boolean => MAJOR_STEPS.has(pitchClass(semitones))

export const isMode = (kind: ScaleKind): boolean => entry(kind).related?.relation === 'parent'

export const isHeptatonic = (kind: ScaleKind): boolean => scaleIntervals(kind).length === 7

export const scaleHasChords = (kind: ScaleKind): boolean =>
  isHeptatonic(kind) && entry(kind).noChords !== true

function blueNote(root: SpelledNote, [first, second]: BlueNote['blue']): Tone {
  const a = toneAbove(root, INTERVALS[first])
  const b = toneAbove(root, INTERVALS[second])
  return Math.abs(b.note.accidental) < Math.abs(a.note.accidental) ? b : a
}

export function spellScale(root: SpelledNote, kind: ScaleKind): Tone[] {
  return entry(kind).intervals.map((interval) =>
    typeof interval === 'string'
      ? toneAbove(root, INTERVALS[interval])
      : blueNote(root, interval.blue),
  )
}

interface RelatedScale extends Related {
  readonly root: SpelledNote
}

export function relatedScale(root: SpelledNote, kind: ScaleKind): RelatedScale | null {
  const { related } = entry(kind)
  const tone = related && spellScale(root, kind)[related.degree]
  return related && tone ? { ...related, root: tone.note } : null
}

export function scaleKey(root: SpelledNote, kind: ScaleKind): Key {
  const { writtenIn } = entry(kind)
  if (writtenIn === 'plain') return { tonic: note('C'), minor: false }
  const major = writtenIn === undefined ? undefined : spellScale(root, kind)[writtenIn]
  if (major) return { tonic: major.note, minor: false }
  const related = relatedScale(root, kind)
  if (related?.relation === 'parent') return { tonic: related.root, minor: false }
  return { tonic: root, minor: isMinorScale(kind) }
}

export function scaleRootSpelling(pc: PitchClass, kind: ScaleKind): SpelledNote {
  const accidentals = (root: SpelledNote) => Math.abs(keySignature(scaleKey(root, kind)))
  const sharp = plainSpelling(pc, true)
  const flat = plainSpelling(pc, false)
  const difference = accidentals(sharp) - accidentals(flat)
  if (difference === 0) return rootSpelling(pc, isMinorScale(kind))
  return difference < 0 ? sharp : flat
}

export const writtenScaleRoot = (root: SpelledNote, kind: ScaleKind): SpelledNote =>
  isWrittenKey(scaleKey(root, kind)) ? root : scaleRootSpelling(pitchClassOf(root), kind)

export const characteristicDegree = (kind: ScaleKind): number | undefined =>
  entry(kind).characteristic

export const COMPARED_SCALES = ['major', 'natural'] as const
export type ComparedScale = (typeof COMPARED_SCALES)[number]

export function scaleDifferences(
  root: SpelledNote,
  kind: ScaleKind,
  other: ScaleKind,
): { readonly at: number; readonly note: SpelledNote }[] {
  const own = spellScale(root, kind)
  const theirs = spellScale(root, other)
  if (own.length !== 7 || theirs.length !== 7) return []
  return theirs.flatMap((tone, at) =>
    own[at]?.pitchClass === tone.pitchClass ? [] : [{ at, note: tone.note }],
  )
}

export const kindComingDown = (kind: ScaleKind): ScaleKind =>
  kind === 'melodic' ? 'natural' : kind

export const keyScale = (key: Key): ScaleKind => key.mode ?? (key.minor ? 'natural' : 'major')

const MINOR_FORMS = ['natural', 'harmonic', 'melodic'] as const

const keyForms = (key: Key): Tone[][] =>
  key.minor && !key.mode
    ? MINOR_FORMS.map((form) => spellScale(key.tonic, form))
    : [spellScale(key.tonic, keyScale(key))]

export const keyTones = (key: Key): Tone[] => keyForms(key).flat()

export function tonesInKey(tones: readonly Tone[], key: Key): boolean {
  return keyForms(key).some((form) =>
    tones.every((tone) => form.some((own) => sameNote(own.note, tone.note))),
  )
}

export function spellInKey(pc: PitchClass, key: Key): SpelledNote {
  const own = keyTones(key).find((tone) => tone.pitchClass === pc)?.note
  if (own) return own
  const raisedThird = spellAbove(key.tonic, INTERVALS.M3)
  if (key.minor && pitchClassOf(raisedThird) === pc) return raisedThird
  const raisedFourth = spellAbove(key.tonic, INTERVALS.A4)
  return pitchClassOf(raisedFourth) === pc && Math.abs(raisedFourth.accidental) < 2
    ? raisedFourth
    : plainSpelling(pc, keyPrefersSharps(key))
}

export function relativeKey(key: Key): Key {
  return signatureKey(keySignature(key), !key.minor)
}
