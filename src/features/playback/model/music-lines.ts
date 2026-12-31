import { HOME_CLEF, LETTERS, topLineStep, type TimeSignature } from '@piano/music'
import { SPACE_PX, TOP_LINE } from '@piano/ui/score'
import {
  breakSystems,
  measureWidths,
  systemLead,
  type NextSystem,
  type Score,
  type StaffId,
  type TimedMusic,
} from '@piano/music/notation'
import { stretchLastPast } from '@/entities/piece'

const BARS_A_LINE = 4
const LEAST_SCALE = 0.65
const MOST_SCALE = { example: 1, subject: 1.3 } as const

export const REACH = 16
export const SIGN_RISE = 8
const HEAD_RISE = SPACE_PX / 2
const SHARP_RISE = 1.4 * SPACE_PX
const FLAT_RISE = 1.75 * SPACE_PX

export const LAST_LINE_STRETCH = stretchLastPast(undefined)

export type MusicSize = keyof typeof MOST_SCALE

export interface MusicLine {
  readonly from: number
  readonly score: Score
  readonly timeBefore: TimeSignature | undefined
  readonly next: NextSystem | undefined
  readonly width: number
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
  const spans = breakSystems(widths, { room: width / LEAST_SCALE - lead, most: BARS_A_LINE }).map(
    (count) => {
      const start = from
      from += count
      const natural = lead + widths.slice(start, from).reduce((sum, bar) => sum + bar, 0)
      return { from: start, to: from, natural }
    },
  )
  const scale = Math.min(MOST_SCALE[size], width / Math.max(...spans.map(({ natural }) => natural)))
  return {
    scale,
    lines: spans.map(({ from, to, natural }) => ({
      from,
      width:
        to === score.measures.length && natural * scale <= width * LAST_LINE_STRETCH
          ? natural * scale
          : width,
      score: { ...score, measures: score.measures.slice(from, to) },
      timeBefore: score.measures[from - 1]?.time,
      next: score.measures[to],
    })),
  }
}

export function roomAbove(
  { score }: MusicLine,
  { scale, band, staff }: { scale: number; band: number; staff?: StaffId | undefined },
): number {
  const top = staff ?? score.staves[0]
  const line = topLineStep(top === 'bass' ? HOME_CLEF.lh : HOME_CLEF.rh)
  const named = score.measures.some(({ chords }) => chords.length > 0)
  const tops = score.measures.flatMap(({ staves }) =>
    (top === undefined ? [] : (staves[top] ?? [])).flatMap(({ events }) =>
      events.flatMap((event) =>
        event.kind === 'notes'
          ? event.notes.map(({ spelled, octave, accidental }) => {
              const step = octave * LETTERS.length + LETTERS.indexOf(spelled.letter)
              const rise = accidental === null ? HEAD_RISE : accidental < 0 ? FLAT_RISE : SHARP_RISE
              return (TOP_LINE + ((line - step) * SPACE_PX) / 2 - rise) * scale
            })
          : [],
      ),
    ),
  )
  const signs = named ? tops.map((head) => head - SIGN_RISE) : []
  return Math.max(0, band - Math.min(TOP_LINE * scale - REACH, ...signs))
}
