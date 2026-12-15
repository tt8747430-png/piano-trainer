import { writtenBarOf } from '@/features/playback'
import type { Performance } from '@/shared/lib/arrangement'
import type { Tick } from '@/shared/lib/music'
import type { LyricLine } from './lyric-lines'

export interface ShownLine extends LyricLine {
  readonly times: number
  readonly copies: readonly Tick[]
}

const chordsOf = (performance: Performance, line: LyricLine): string =>
  [
    line.to - line.from,
    ...line.segments.map(({ chord, from, to }) =>
      chord === null
        ? ''
        : `${performance.chords[chord]?.symbol ?? ''}@${from - line.from}-${to - line.from}`,
    ),
  ].join(' ')

function timesPlayed(performance: Performance, bars: readonly number[]): number {
  const played = performance.bars.map((_, at) => writtenBarOf(performance, at))
  const at = played.indexOf(bars[0] ?? -1)
  if (at < 0) return 1
  const playsAt = (from: number) => bars.every((bar, i) => played[from + i] === bar)
  let times = 0
  while (playsAt(at + times * bars.length)) times++
  return Math.max(1, times)
}

export function foldRepeats(performance: Performance, lines: readonly LyricLine[]): ShownLine[] {
  const shown: ShownLine[] = []
  for (const line of lines) {
    const chords = line.segments.some(({ chord }) => chord !== null)
    const times = !line.sung && chords ? timesPlayed(performance, line.bars) : 1
    const last = shown.at(-1)
    const folds =
      last !== undefined &&
      !line.sung &&
      !last.sung &&
      chords &&
      last.section === line.section &&
      line.bars[0] === (last.bars.at(-1) ?? -1) + 1 &&
      chordsOf(performance, last) === chordsOf(performance, line)
    if (folds) {
      shown[shown.length - 1] = {
        ...last,
        bars: [...last.bars, ...line.bars],
        times: last.times + times,
        copies: [...last.copies, line.from - last.from],
      }
    } else shown.push({ ...line, times, copies: [0] })
  }
  return shown
}
