import { notate, type Score, type StaffId, type TimedMusic } from '@/shared/lib/notation'

export const BARS_A_LINE = 4

interface StaffLine {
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

export function staffLines<Bar>(
  bars: readonly Bar[],
  musicOf: (shown: readonly Bar[]) => TimedMusic,
): StaffLine[] {
  const lines = Array.from({ length: Math.ceil(bars.length / BARS_A_LINE) }, (_, line) => {
    const from = line * BARS_A_LINE
    const shown = bars.slice(from, from + BARS_A_LINE)
    const music = musicOf(shown)
    return { from, count: shown.length, music, score: notate(music) }
  })
  const staff = soleStaff(lines)
  return lines.map((line) => ({ ...line, staff }))
}
