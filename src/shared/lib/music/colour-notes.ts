import type { ChordQuality } from './chord-quality'
import { buildChord, CHORD_PARTS, type ChordParts } from './chord-parts'
import {
  INTERVALS,
  intervalBetween,
  type Interval,
  type IntervalName,
  type LabelledInterval,
} from './interval'
import type { Key } from './key'
import { note, pitchClassOf, type SpelledNote } from './note'
import type { PitchClass } from './pitch'
import { keyScale, spellScale } from './scale'
import { toneAbove, type ChordRole } from './tone'

export const COLOUR_GROUPS = ['chord', 'tension', 'avoid'] as const
export type ColourGroup = (typeof COLOUR_GROUPS)[number]

export interface ColourNote {
  readonly interval: Interval
  readonly label: string
  readonly group: ColourGroup
  readonly note: SpelledNote
  readonly pitchClass: PitchClass
  readonly role: ChordRole
  readonly added: boolean
  readonly toggled: ChordParts | null
}

export const TENSION_CHORDS = [
  'maj7',
  'm7',
  'd7',
  'hd',
  's5',
  'mM7',
  'M7s5',
  'sus7',
  'o7',
] as const satisfies readonly ChordQuality[]
export type TensionChord = (typeof TENSION_CHORDS)[number]

const AVAILABLE: Readonly<Partial<Record<ChordQuality, readonly IntervalName[]>>> &
  Readonly<Record<TensionChord, readonly IntervalName[]>> = {
  maj7: ['M9', 'A11', 'M13'],
  m7: ['M9', 'P11', 'M13'],
  d7: ['m9', 'M9', 'A9', 'A11', 'm13', 'M13'],
  hd: ['M9', 'P11', 'm13'],
  s5: ['m9', 'M9', 'A9', 'A11'],
  mM7: ['M9', 'P11', 'M13'],
  M7s5: ['M9', 'A11'],
  sus7: ['m9', 'M9', 'M13'],
  o7: ['M9', 'P11', 'm13', 'M7'],
}

export const availableTensions = (quality: ChordQuality): readonly LabelledInterval[] =>
  (AVAILABLE[quality] ?? []).map((name) => INTERVALS[name])

const DOMINANTS: ReadonlySet<ChordQuality> = new Set(['d7', 's5', 'sus7'])

const CANDIDATES: readonly (readonly IntervalName[])[] = [
  [],
  ['m9'],
  ['M2', 'M9'],
  ['A9'],
  ['M3'],
  ['P4', 'P11'],
  ['A11'],
  ['P5'],
  ['m13'],
  ['M6', 'M13'],
  ['m7'],
  ['M7'],
]
const INSIDE_THE_OCTAVE: ReadonlySet<IntervalName> = new Set(['M2', 'P4', 'M6'])
const SEVENTHS: ReadonlySet<IntervalName> = new Set(['m7', 'M7'])

const REFERENCE = note('C')
const setKey = (semitones: readonly number[]): string =>
  [...semitones].sort((a, b) => a - b).join(' ')
const semitonesOf = (parts: ChordParts): number[] =>
  buildChord(REFERENCE, parts).tones.map((tone) => tone.semitones)

let byTones: ReadonlyMap<string, ChordParts> | undefined
function builtWith(semitones: readonly number[]): ChordParts | null {
  byTones ??= new Map(CHORD_PARTS.map((parts) => [setKey(semitonesOf(parts)), parts]))
  return byTones.get(setKey(semitones)) ?? null
}

const coreOf = (parts: ChordParts): ChordParts => ({
  ...parts,
  size: parts.size > 5 ? 7 : 5,
  added: [],
  alterations: parts.alterations.filter((each) => each === 'b5'),
})

export function withColour(parts: ChordParts, interval: LabelledInterval): ChordParts | null {
  const now = semitonesOf(parts)
  const next = now.includes(interval.semitones)
    ? now.filter((each) => each !== interval.semitones)
    : [...now, interval.semitones]
  return builtWith(next)
}

function labelOf(interval: LabelledInterval, triad: boolean, buildable: boolean): string {
  if (!triad || !buildable || interval.semitones === INTERVALS.M6.semitones) return interval.degree
  return `add${interval.degree}`
}

export function colourNotes(root: SpelledNote, parts: ChordParts, key?: Key): ColourNote[] {
  const core = buildChord(root, coreOf(parts))
  const corePcs = new Set(core.tones.map((tone) => tone.semitones % 12))
  const has = new Set(semitonesOf(parts))
  const triad = parts.size === 5
  const base = pitchClassOf(root)
  const scale =
    key && !(core.quality && DOMINANTS.has(core.quality))
      ? new Set(
          spellScale(key.tonic, keyScale(key)).map((tone) => (tone.pitchClass - base + 12) % 12),
        )
      : undefined
  const inKey = scale?.has(0) ? scale : undefined
  const table = !triad && core.quality ? AVAILABLE[core.quality] : undefined
  const tensions = new Set(table?.map((name) => INTERVALS[name].semitones % 12))
  const clashes = (pc: number) => corePcs.has((pc + 11) % 12)

  const own = core.tones.map((tone): ColourNote => ({
    interval: intervalBetween(root, tone.note),
    label: tone.degree,
    group: 'chord',
    note: tone.note,
    pitchClass: tone.pitchClass,
    role: tone.role,
    added: true,
    toggled: null,
  }))
  const colours = CANDIDATES.flatMap((names, pc): ColourNote[] => {
    if (corePcs.has(pc)) return []
    const intervals = names
      .filter((name) => (triad ? !SEVENTHS.has(name) : !INSIDE_THE_OCTAVE.has(name)))
      .map((name) => INTERVALS[name])
    const present = intervals.some((interval) => has.has(interval.semitones))
    if (inKey && !inKey.has(pc) && !present) return []
    const group: ColourGroup = inKey
      ? inKey.has(pc) && !clashes(pc)
        ? 'tension'
        : 'avoid'
      : table
        ? tensions.has(pc)
          ? 'tension'
          : 'avoid'
        : clashes(pc)
          ? 'avoid'
          : 'tension'
    const offered = intervals.map((interval) => ({
      interval,
      toggled: withColour(parts, interval),
    }))
    const buildable = offered.filter((each) => each.toggled !== null)
    const shown = buildable.length > 0 ? buildable : offered.slice(-1)
    return shown.map(({ interval, toggled }) => {
      const tone = toneAbove(root, interval)
      return {
        interval,
        label: labelOf(interval, triad, toggled !== null),
        group,
        note: tone.note,
        pitchClass: tone.pitchClass,
        role: tone.role,
        added: has.has(interval.semitones),
        toggled,
      }
    })
  })
  return [...own, ...colours]
}
