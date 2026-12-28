import type { TimeSignature } from '@piano/music'
import {
  measureWidths,
  systemLead,
  type NextSystem,
  type Score,
  type StaffId,
  type TimedMusic,
} from '@piano/music/notation'
import { breakSystems } from '@/shared/lib'

const BARS_A_LINE = 4
const LEAST_SCALE = 0.7
const MOST_SCALE = { example: 1, subject: 1.3 } as const

export type MusicSize = keyof typeof MOST_SCALE

export interface MusicLine {
  readonly from: number
  readonly score: Score
  readonly timeBefore: TimeSignature | undefined
  readonly next: NextSystem | undefined
  readonly fills: boolean
}

export function soleStaff({ notes }: TimedMusic): StaffId | undefined {
  const hands = new Set(notes.map(({ hand }) => hand))
  if (hands.size !== 1) return undefined
  if (hands.has('rh')) return 'treble'
  return hands.has('lh') ? 'bass' : undefined
}

export function musicLines(
  score: Score,
  { width, size, staff }: { width: number; size: MusicSize; staff?: StaffId | undefined },
): { readonly scale: number; readonly lines: readonly MusicLine[] } {
  const lead = systemLead(score)
  const widths = measureWidths(staff ? { ...score, staves: [staff] } : score, LEAST_SCALE)
  let from = 0
  const spans = breakSystems(widths, width / LEAST_SCALE - lead, BARS_A_LINE).map((count) => {
    const start = from
    from += count
    const natural = lead + widths.slice(start, from).reduce((sum, bar) => sum + bar, 0)
    return { from: start, to: from, natural }
  })
  const scale = Math.min(MOST_SCALE[size], width / Math.max(...spans.map(({ natural }) => natural)))
  return {
    scale,
    lines: spans.map(({ from, to, natural }) => ({
      from,
      score: { ...score, measures: score.measures.slice(from, to) },
      timeBefore: score.measures[from - 1]?.time,
      next: score.measures[to],
      fills: natural * scale * 2 > width,
    })),
  }
}
