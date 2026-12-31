import { drawnStaves } from './drawn-staves'
import type { Score, StaffId } from '@piano/music/notation'

export const TOP_LINE = 30
const STAFF_GAP = 101
const LAST_STAFF = 101
export const VERSE = 22
export const GAP_SPACES = 6
export const SPACE_PX = 10
export const HEAD_STEP = 4
export const BRACE_SPACES = 10 / 3

const gapOf = (spaces: number): number => STAFF_GAP + (spaces - GAP_SPACES) * SPACE_PX

export const staffHeight = (count: number, verses = 0, gap = GAP_SPACES): number =>
  gapOf(gap) * (count - 1) + LAST_STAFF + verses * VERSE

function versesOf(score: Score, staves: readonly StaffId[] = score.staves): number {
  let verses = 0
  const written = staves.filter((staff) => score.staves.includes(staff))
  for (const measure of score.measures)
    for (const staff of written)
      for (const voice of measure.staves[staff] ?? [])
        for (const event of voice.events)
          if (event.kind === 'notes') verses = Math.max(verses, event.lyrics?.length ?? 0)
  return verses
}

export const scoreHeight = (
  score: Score,
  staves: readonly StaffId[] = score.staves,
  gap = GAP_SPACES,
): number => staffHeight(drawnStaves(score, undefined, staves).length, versesOf(score, staves), gap)

export const staffTops = (count: number): number[] =>
  Array.from({ length: count }, (_, index) => index * STAFF_GAP + TOP_LINE)
