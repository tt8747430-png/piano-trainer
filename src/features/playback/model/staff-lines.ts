import { notate, type Score, type TimedMusic } from '@/shared/lib/notation'

export const BARS_A_LINE = 4

interface StaffLine {
  readonly from: number
  readonly count: number
  readonly music: TimedMusic
  readonly score: Score
}

export function staffLines<Bar>(
  bars: readonly Bar[],
  musicOf: (shown: readonly Bar[]) => TimedMusic,
): StaffLine[] {
  return Array.from({ length: Math.ceil(bars.length / BARS_A_LINE) }, (_, line) => {
    const from = line * BARS_A_LINE
    const shown = bars.slice(from, from + BARS_A_LINE)
    const music = musicOf(shown)
    return { from, count: shown.length, music, score: notate(music) }
  })
}
