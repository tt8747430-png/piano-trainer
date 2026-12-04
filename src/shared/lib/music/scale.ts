import { INTERVALS, type IntervalName, type Interval } from './interval'
import { keyPrefersSharps, keySignature, type Key } from './key'
import { degreeNames, type DegreeName } from './key-relations'
import { note, plainSpelling, rootSpelling, sameNote, type SpelledNote } from './note'
import type { PitchClass } from './pitch'
import { toneAbove, type Tone } from './tone'

export const SCALE_FAMILIES = ['keys', 'modes', 'blues', 'symmetric', 'other'] as const
type ScaleFamily = (typeof SCALE_FAMILIES)[number]

export const SCALE_KINDS = [
  'major',
  'natural',
  'harmonic',
  'melodic',
  'dorian',
  'phrygian',
  'lydian',
  'mixolydian',
  'locrian',
  'pent',
  'mpent',
  'majorBlues',
  'blues',
  'wholeTone',
  'halfWhole',
  'wholeHalf',
  'chromatic',
  'harmonicMajor',
  'hungarian',
  'bebopMajor',
  'bebopDominant',
] as const
export type ScaleKind = (typeof SCALE_KINDS)[number]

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
  readonly related?: Related
  readonly writtenIn?: 'plain' | number
  readonly noChords?: true
}

const relative = (kind: ScaleKind, degree: number): Related => ({
  kind,
  degree,
  relation: 'relative',
})
const parent = (degree: number): Related => ({ kind: 'major', degree, relation: 'parent' })

const SCALES: Readonly<Record<ScaleKind, ScaleEntry>> = {
  major: {
    family: 'keys',
    intervals: ['r', 'M2', 'M3', 'P4', 'P5', 'M6', 'M7'],
    minor: false,
    related: relative('natural', 5),
  },
  natural: {
    family: 'keys',
    intervals: ['r', 'M2', 'm3', 'P4', 'P5', 'm6', 'm7'],
    minor: true,
    related: relative('major', 2),
  },
  harmonic: {
    family: 'keys',
    intervals: ['r', 'M2', 'm3', 'P4', 'P5', 'm6', 'M7'],
    minor: true,
    related: relative('major', 2),
  },
  melodic: {
    family: 'keys',
    intervals: ['r', 'M2', 'm3', 'P4', 'P5', 'M6', 'M7'],
    minor: true,
    related: relative('major', 2),
  },
  dorian: {
    family: 'modes',
    intervals: ['r', 'M2', 'm3', 'P4', 'P5', 'M6', 'm7'],
    minor: true,
    related: parent(6),
  },
  phrygian: {
    family: 'modes',
    intervals: ['r', 'm2', 'm3', 'P4', 'P5', 'm6', 'm7'],
    minor: true,
    related: parent(5),
  },
  lydian: {
    family: 'modes',
    intervals: ['r', 'M2', 'M3', 'A4', 'P5', 'M6', 'M7'],
    minor: false,
    related: parent(4),
  },
  mixolydian: {
    family: 'modes',
    intervals: ['r', 'M2', 'M3', 'P4', 'P5', 'M6', 'm7'],
    minor: false,
    related: parent(3),
  },
  locrian: {
    family: 'modes',
    intervals: ['r', 'm2', 'm3', 'P4', 'd5', 'm6', 'm7'],
    minor: true,
    related: parent(1),
  },
  pent: {
    family: 'blues',
    intervals: ['r', 'M2', 'M3', 'P5', 'M6'],
    minor: false,
    related: relative('mpent', 4),
  },
  mpent: {
    family: 'blues',
    intervals: ['r', 'm3', 'P4', 'P5', 'm7'],
    minor: true,
    related: relative('pent', 1),
  },
  majorBlues: {
    family: 'blues',
    intervals: ['r', 'M2', { blue: ['m3', 'A2'] }, 'M3', 'P5', 'M6'],
    minor: false,
    related: relative('blues', 5),
  },
  blues: {
    family: 'blues',
    intervals: ['r', 'm3', 'P4', { blue: ['d5', 'A4'] }, 'P5', 'm7'],
    minor: true,
    related: relative('majorBlues', 1),
  },
  wholeTone: {
    family: 'symmetric',
    intervals: ['r', 'M2', 'M3', 'A4', 'A5', 'm7'],
    minor: false,
    writtenIn: 'plain',
  },
  halfWhole: {
    family: 'symmetric',
    intervals: ['r', 'm2', 'm3', 'M3', 'A4', 'P5', 'M6', 'm7'],
    minor: false,
    writtenIn: 'plain',
  },
  wholeHalf: {
    family: 'symmetric',
    intervals: ['r', 'M2', 'm3', 'P4', 'd5', 'm6', 'M6', 'M7'],
    minor: true,
    writtenIn: 'plain',
  },
  chromatic: {
    family: 'symmetric',
    intervals: ['r', 'm2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7'],
    minor: false,
    writtenIn: 'plain',
  },
  harmonicMajor: {
    family: 'other',
    intervals: ['r', 'M2', 'M3', 'P4', 'P5', 'm6', 'M7'],
    minor: false,
  },
  hungarian: {
    family: 'other',
    intervals: ['r', 'M2', 'm3', 'A4', 'P5', 'm6', 'M7'],
    minor: true,
    noChords: true,
  },
  bebopMajor: {
    family: 'other',
    intervals: ['r', 'M2', 'M3', 'P4', 'P5', 'A5', 'M6', 'M7'],
    minor: false,
  },
  bebopDominant: {
    family: 'other',
    intervals: ['r', 'M2', 'M3', 'P4', 'P5', 'M6', 'm7', 'M7'],
    minor: false,
    writtenIn: 3,
  },
}

const scaleFamily = (kind: ScaleKind): ScaleFamily => SCALES[kind].family

export const scaleKindsIn = (family: ScaleFamily): readonly ScaleKind[] =>
  SCALE_KINDS.filter((kind) => scaleFamily(kind) === family)

export const isMinorScale = (kind: ScaleKind): boolean => SCALES[kind].minor

export const keyMode = (kind: ScaleKind): 'major' | 'minor' | null =>
  scaleFamily(kind) === 'keys' ? (isMinorScale(kind) ? 'minor' : 'major') : null

const plainInterval = (interval: ScaleInterval): IntervalName =>
  typeof interval === 'string' ? interval : interval.blue[0]

export const scaleIntervals = (kind: ScaleKind): readonly Interval[] =>
  SCALES[kind].intervals.map((interval) => INTERVALS[plainInterval(interval)])

export const isMode = (kind: ScaleKind): boolean => SCALES[kind].related?.relation === 'parent'

export const isHeptatonic = (kind: ScaleKind): boolean => scaleIntervals(kind).length === 7

export const scaleHasChords = (kind: ScaleKind): boolean =>
  isHeptatonic(kind) && SCALES[kind].noChords !== true

function blueNote(root: SpelledNote, [first, second]: BlueNote['blue']): Tone {
  const a = toneAbove(root, INTERVALS[first])
  const b = toneAbove(root, INTERVALS[second])
  return Math.abs(b.note.accidental) < Math.abs(a.note.accidental) ? b : a
}

export function spellScale(root: SpelledNote, kind: ScaleKind): Tone[] {
  return SCALES[kind].intervals.map((interval) =>
    typeof interval === 'string'
      ? toneAbove(root, INTERVALS[interval])
      : blueNote(root, interval.blue),
  )
}

interface RelatedScale extends Related {
  readonly root: SpelledNote
}

export function relatedScale(root: SpelledNote, kind: ScaleKind): RelatedScale | null {
  const { related } = SCALES[kind]
  const tone = related && spellScale(root, kind)[related.degree]
  return related && tone ? { ...related, root: tone.note } : null
}

export function scaleKey(root: SpelledNote, kind: ScaleKind): Key {
  const { writtenIn } = SCALES[kind]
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

const NAMED_DEGREES: ReadonlySet<ScaleKind> = new Set(['major', 'natural', 'harmonic', 'melodic'])

export function scaleDegreeNames(kind: ScaleKind): readonly DegreeName[] | null {
  if (!NAMED_DEGREES.has(kind)) return null
  return degreeNames(scaleIntervals(kind)[6]?.semitones !== 11)
}

export function alteredFromMajor(kind: ScaleKind): number[] {
  return spellScale(note('C'), kind).flatMap((tone, at) =>
    /[♭♯#𝄫𝄪]/u.test(tone.degree) ? [at] : [],
  )
}

const CHARACTERISTIC: Partial<Record<ScaleKind, number>> = {
  dorian: 5,
  phrygian: 1,
  lydian: 3,
  mixolydian: 6,
  locrian: 4,
}
export const characteristicDegree = (kind: ScaleKind): number | undefined => CHARACTERISTIC[kind]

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

export const keyScale = (key: Key): ScaleKind => (key.minor ? 'natural' : 'major')

export const keyTones = (key: Key): Tone[] =>
  key.minor
    ? [...spellScale(key.tonic, 'natural'), ...spellScale(key.tonic, 'melodic')]
    : spellScale(key.tonic, 'major')

export function tonesInKey(tones: readonly Tone[], key: Key): boolean {
  const notes = keyTones(key)
  return tones.every((tone) => notes.some((note) => sameNote(note.note, tone.note)))
}

export function spellInKey(pc: PitchClass, key: Key): SpelledNote {
  return (
    keyTones(key).find((tone) => tone.pitchClass === pc)?.note ??
    plainSpelling(pc, keyPrefersSharps(key))
  )
}

const MODES_OF_MAJOR: readonly ScaleKind[] = [
  'major',
  'dorian',
  'phrygian',
  'lydian',
  'mixolydian',
  'natural',
  'locrian',
]

export function modesOfKey(key: Key): { readonly root: SpelledNote; readonly kind: ScaleKind }[] {
  const own = keyScale(key)
  const major = key.minor ? relatedScale(key.tonic, 'natural')?.root : key.tonic
  if (!major) return []
  const notes = spellScale(major, 'major')
  return MODES_OF_MAJOR.flatMap((kind, degree) => {
    const root = notes[degree]?.note
    return root && kind !== own ? [{ root, kind }] : []
  })
}

export function relativeKey(key: Key): Key {
  const related = relatedScale(key.tonic, keyScale(key))
  if (!related) throw new RangeError('Every major and minor key has a relative')
  return { tonic: related.root, minor: !key.minor }
}
