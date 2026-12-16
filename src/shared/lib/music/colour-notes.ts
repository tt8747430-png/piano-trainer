import type { ChordQuality } from './chord-quality'
import { INTERVALS, type IntervalName, type LabelledInterval } from './interval'
export const TENSION_CHORDS = ['maj7', 'm7', 'd7', 'hd', 's5', 'mM7', 'M7s5', 'sus7', 'o7'] as const
type TensionChord = (typeof TENSION_CHORDS)[number]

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
