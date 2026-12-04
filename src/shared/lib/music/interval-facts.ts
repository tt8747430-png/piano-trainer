import type { Interval, IntervalName } from './interval'
import { plainSemitones } from './note'

export const INTERVAL_GROUPS = {
  simple: ['r', 'm2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'],
  compound: [
    'm9',
    'M9',
    'm10',
    'M10',
    'P11',
    'A11',
    'd12',
    'P12',
    'm13',
    'M13',
    'm14',
    'M14',
    'P15',
  ],
} as const satisfies Record<string, readonly IntervalName[]>
export type IntervalGroup = keyof typeof INTERVAL_GROUPS
export const INTERVAL_GROUP_IDS = ['simple', 'compound'] as const satisfies readonly IntervalGroup[]
export type ReferenceInterval = (typeof INTERVAL_GROUPS)[IntervalGroup][number]

type Consonance = 'perfect' | 'imperfect' | 'dissonance'

const PERFECT_STEPS = new Set([0, 3, 4])
const IMPERFECT_STEPS = new Set([2, 5])

export function consonanceOf({ steps, semitones }: Interval): Consonance {
  const step = steps % 7
  const off = (semitones % 12) - plainSemitones(step)
  if (PERFECT_STEPS.has(step)) return off === 0 ? 'perfect' : 'dissonance'
  if (IMPERFECT_STEPS.has(step) && (off === 0 || off === -1)) return 'imperfect'
  return 'dissonance'
}

const BY_SPAN = INTERVAL_GROUPS.simple.slice(0, 12)

export function spanInterval(semitones: number): ReferenceInterval {
  if (semitones > 0 && semitones % 12 === 0) return 'P8'
  const name = BY_SPAN[semitones % 12]
  if (!name) throw new RangeError(`${semitones} semitones is no span of two keys`)
  return name
}
