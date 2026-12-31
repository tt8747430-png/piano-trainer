import type { ExtraStaff } from '@piano/music'
import type { Measure, Score, StaffId } from './types'

export const extraShownIn = (extra: ExtraStaff, bar: number): boolean =>
  extra.bars.some(({ first, last }) => bar >= first && bar <= last)

const absentFrom = (measures: readonly Pick<Measure, 'absent'>[], staff: StaffId): boolean =>
  measures.length > 0 && measures.every(({ absent }) => absent?.some((each) => each === staff))

export const presentStaves = (
  staves: readonly StaffId[],
  measures: readonly Pick<Measure, 'absent'>[],
): readonly StaffId[] => staves.filter((staff) => !absentFrom(measures, staff))

export const comesAndGoes = (
  staves: readonly StaffId[],
  measures: readonly Pick<Measure, 'absent'>[],
): boolean =>
  staves.some((staff) => measures.some(({ absent }) => absent?.some((each) => each === staff)))

export const namedStaves = (
  score: Pick<Score, 'staves' | 'extras'>,
  staves: readonly StaffId[] = score.staves,
): readonly StaffId[] => staves.filter((staff) => !score.extras?.includes(staff))

export function systemScore(score: Score, from: number, to: number): Score {
  const measures = score.measures.slice(from, to)
  return { ...score, measures, staves: presentStaves(score.staves, measures) }
}
