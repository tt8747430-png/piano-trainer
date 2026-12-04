import type { Score, StaffId } from '@/shared/lib/notation'

export const TOP_LINE = 30
export const STAFF_GAP = 101
export const LAST_STAFF = 101
export const VERSE = 22

export const staffHeight = (staff: StaffId | undefined, count = 2, verses = 0): number =>
  STAFF_GAP * ((staff ? 1 : count) - 1) + LAST_STAFF + verses * VERSE

export function versesOf(score: Score, staves: readonly StaffId[] = score.staves): number {
  let verses = 0
  const written = staves.filter((staff) => score.staves.includes(staff))
  for (const measure of score.measures)
    for (const staff of written)
      for (const voice of measure.staves[staff] ?? [])
        for (const event of voice.events)
          if (event.kind === 'notes') verses = Math.max(verses, event.lyrics?.length ?? 0)
  return verses
}

export const scoreHeight = (score: Score, staves: readonly StaffId[] = score.staves): number =>
  staffHeight(undefined, staves.length, versesOf(score, staves))

export const staffTops = (count: number): number[] =>
  Array.from({ length: count }, (_, index) => index * STAFF_GAP + TOP_LINE)
