import type { Score, StaffId } from '@/shared/lib/notation'

export const drawnStaves = (
  score: Score,
  staff: StaffId | undefined,
  staves: readonly StaffId[] | undefined,
): readonly StaffId[] =>
  staff ? [staff] : (staves?.filter((each) => score.staves.includes(each)) ?? score.staves)
