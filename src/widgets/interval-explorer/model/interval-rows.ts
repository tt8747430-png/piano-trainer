import { intervalExample, writesInterval } from '@/features/play-example'
import {
  INTERVAL_GROUP_IDS,
  INTERVAL_GROUPS,
  type IntervalGroup,
  type ReferenceInterval,
  type SpelledNote,
} from '@/shared/lib/music'
import type { IntervalSpeed } from '@/entities/settings'
import { intervalSounds, type IntervalWay, type NoteSound } from '@/shared/lib/schedule'

export type RowInterval = ReferenceInterval | 'd5'

export const INTERVAL_ROWS: Readonly<Record<IntervalGroup, readonly RowInterval[]>> = {
  simple: INTERVAL_GROUPS.simple.flatMap((name): RowInterval[] =>
    name === 'A4' ? ['A4', 'd5'] : [name],
  ),
  compound: INTERVAL_GROUPS.compound,
}

export const EVERY_INTERVAL_GAP = 2

export const ROW_INTERVALS: readonly RowInterval[] = INTERVAL_GROUP_IDS.flatMap(
  (group) => INTERVAL_ROWS[group],
)

const INTERVAL_PACE: Readonly<Record<IntervalSpeed, number>> = {
  slow: 1.5,
  medium: 1,
  fast: 0.6,
}

export function oneInterval(
  root: SpelledNote,
  name: RowInterval,
  way: IntervalWay,
  speed: IntervalSpeed,
): NoteSound[] {
  const { low, high } = intervalExample(root, name)
  const pace = INTERVAL_PACE[speed]
  return intervalSounds(low, high, way).map((sound) => ({
    ...sound,
    at: sound.at * pace,
    duration: sound.duration * pace,
  }))
}

export function everyInterval(
  root: SpelledNote,
  way: IntervalWay,
  speed: IntervalSpeed,
  names: readonly RowInterval[] = ROW_INTERVALS,
): NoteSound[] {
  const gap = EVERY_INTERVAL_GAP * INTERVAL_PACE[speed]
  return names
    .filter((name) => writesInterval(root, name))
    .flatMap((name, i) =>
      oneInterval(root, name, way, speed).map((sound) => ({ ...sound, at: sound.at + i * gap })),
    )
}

export const isRowInterval = (raw: unknown): raw is RowInterval =>
  ROW_INTERVALS.some((name) => name === raw)

export const INVERSIONS: Readonly<Partial<Record<RowInterval, RowInterval>>> = {
  r: 'P8',
  m2: 'M7',
  M2: 'm7',
  m3: 'M6',
  M3: 'm6',
  P4: 'P5',
  A4: 'd5',
  d5: 'A4',
  P5: 'P4',
  m6: 'M3',
  M6: 'm3',
  m7: 'M2',
  M7: 'm2',
  P8: 'r',
}
