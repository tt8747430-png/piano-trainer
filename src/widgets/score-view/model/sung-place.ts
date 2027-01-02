import {
  firstPlayedBar,
  loopTicks,
  writtenBarOf,
  type BarRange,
  type PlayedPlace,
} from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import { soundingLine, type LyricLine, type Span } from './lyric-lines'

interface SungVerse {
  readonly line: LyricLine
  readonly verse: number
}

export type SungPlace =
  | (SungVerse & { readonly kind: 'line'; readonly coming: SungVerse | undefined })
  | { readonly kind: 'wait'; readonly coming: SungVerse; readonly progress: number }

type LineOf = ReadonlyMap<number, LyricLine>

function timesSung(performance: Performance, lineOf: LineOf, played: number): number {
  const written = (bar: number) => writtenBarOf(performance, bar)
  const line = lineOf.get(written(played))
  let start = played
  while (
    start > 0 &&
    lineOf.get(written(start - 1)) === line &&
    written(start - 1) < written(start)
  )
    start--
  return performance.bars.filter((_, bar) => bar <= start && written(bar) === written(start)).length
}

function verseSung(
  performance: Performance,
  lineOf: LineOf,
  line: LyricLine,
  played: number,
): SungVerse {
  const sung = line.words.flatMap((words, verse) => (words.length > 0 ? [verse] : []))
  const time = timesSung(performance, lineOf, played)
  return { line, verse: sung.findLast((verse) => verse < time) ?? sung[0] ?? 0 }
}

function comingAfter(
  performance: Performance,
  lineOf: LineOf,
  played: number,
  loop: BarRange | null,
): { readonly line: LyricLine; readonly bar: number } | undefined {
  const after = (bar: number) => (loop && bar === loop.last ? loop.first : bar + 1)
  const count = performance.bars.length
  let before = writtenBarOf(performance, played)
  for (let bar = after(played), steps = 0; bar < count && steps < count; steps++) {
    const written = writtenBarOf(performance, bar)
    const line = lineOf.get(written)
    if (line?.sung && (line !== lineOf.get(before) || written !== before + 1)) return { line, bar }
    before = written
    bar = after(bar)
  }
  return undefined
}

export function sungPlace(
  written: Performance,
  lines: readonly LyricLine[],
  { performance, bar: now }: PlayedPlace,
  at: Span,
  loop: BarRange | null,
): SungPlace | null {
  const lineOf = new Map<number, LyricLine>()
  for (const line of lines) for (const bar of line.bars) lineOf.set(bar, line)
  const lineAt = (played: number) => lineOf.get(writtenBarOf(performance, played))
  const writtenStart = (played: number) => {
    const bar = writtenBarOf(performance, played)
    return written.bars[firstPlayedBar(written, bar) ?? bar]?.startTick ?? 0
  }
  const verseAt = (line: LyricLine, played: number) => verseSung(performance, lineOf, line, played)
  const next = comingAfter(performance, lineOf, now, loop)
  const here = lineAt(now)
  if (next && next.line !== here && soundingLine([next.line], at) === 0) {
    const coming = comingAfter(performance, lineOf, next.bar, loop)
    return {
      kind: 'line',
      ...verseAt(next.line, next.bar),
      coming: coming && verseAt(coming.line, coming.bar),
    }
  }
  if (here?.sung)
    return {
      kind: 'line',
      ...verseAt(here, now),
      coming: next && verseAt(next.line, next.bar),
    }
  if (!next) return null
  const coming = verseAt(next.line, next.bar)
  let start = now
  while (start > (loop?.first ?? 0) && !lineAt(start - 1)?.sung) start--
  const from = performance.bars[start]?.startTick ?? 0
  const reached = performance.bars[next.bar]?.startTick ?? 0
  const word = next.line.words[coming.verse]?.[0]?.at ?? next.line.from
  const passage = loop ? loopTicks(performance, loop) : null
  const round = passage && next.bar <= now ? passage.to - passage.from : 0
  const to = reached + word - writtenStart(next.bar) + round
  const heard = (performance.bars[now]?.startTick ?? 0) + at.to - writtenStart(now)
  const progress = to > from ? (heard - from) / (to - from) : 1
  return { kind: 'wait', coming, progress: Math.min(1, Math.max(0, progress)) }
}
