import { notate, type Score, type StaffId, type TimedMusic } from '@piano/music/notation'

export const BARS_A_LINE = 4
export const STAFF_TEMPO = 120

export interface StaffLine {
  readonly from: number
  readonly count: number
  readonly music: TimedMusic
  readonly score: Score
  readonly staff: StaffId | undefined
}

function soleStaff(lines: readonly { readonly music: TimedMusic }[]): StaffId | undefined {
  const hands = new Set(lines.flatMap(({ music }) => music.notes.map(({ hand }) => hand)))
  if (hands.size !== 1) return undefined
  if (hands.has('rh')) return 'treble'
  return hands.has('lh') ? 'bass' : undefined
}

function barsOnLines(bars: number): number[] {
  const lines = Math.ceil(bars / BARS_A_LINE)
  const alone = lines > 1 && bars % BARS_A_LINE === 1
  return Array.from({ length: lines }, (_, line) =>
    alone
      ? Math.floor(bars / lines) + (line < bars % lines ? 1 : 0)
      : Math.min(BARS_A_LINE, bars - line * BARS_A_LINE),
  )
}

export const fillsLine = (line: StaffLine, lines: readonly StaffLine[]): boolean =>
  line.count * 2 > Math.max(...lines.map(({ count }) => count))

export function staffLines<Bar>(
  bars: readonly Bar[],
  musicOf: (shown: readonly Bar[]) => TimedMusic,
): StaffLine[] {
  let from = 0
  const lines = barsOnLines(bars.length).map((count) => {
    const start = from
    from += count
    const shown = bars.slice(start, start + count)
    const music = musicOf(shown)
    return { from: start, count, music, score: notate(music) }
  })
  const staff = soleStaff(lines)
  return lines.map((line) => ({ ...line, staff }))
}
