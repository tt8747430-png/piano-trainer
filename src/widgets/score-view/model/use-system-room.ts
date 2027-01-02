import { useMemo } from 'react'
import type { Score } from '@piano/music/notation'
import { systemRoom, type MeasuredBy, type MeasuredBars } from './sheet-measures'

const NO_MUSIC: MeasuredBars = { room: Infinity, widths: [], leads: [] }

export function useSystemRoom(
  score: Score | undefined,
  { staves, width, scale, chordSymbols, labels, spreads, leastChord }: MeasuredBy,
): MeasuredBars {
  return useMemo(
    () =>
      score
        ? systemRoom(score, { staves, width, scale, chordSymbols, labels, spreads, leastChord })
        : NO_MUSIC,
    [score, staves, width, scale, chordSymbols, labels, spreads, leastChord],
  )
}
