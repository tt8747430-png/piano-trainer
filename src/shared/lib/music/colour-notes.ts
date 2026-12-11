import type { ChordQuality } from './chord-quality'
import { buildChord, CHORD_PARTS, type ChordParts } from './chord-parts'
import { INTERVALS, type IntervalName, type LabelledInterval } from './interval'
import { note } from './note'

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

export function withColour(parts: ChordParts, interval: LabelledInterval): ChordParts | null {
  const now = semitonesOf(parts)
  const next = now.includes(interval.semitones)
    ? now.filter((each) => each !== interval.semitones)
    : [...now, interval.semitones]
  return builtWith(next)
}
