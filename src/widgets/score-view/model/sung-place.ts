import { firstPlayedBar, loopTicks, writtenBarOf, type BarRange } from '@/features/playback'
import type { Performance } from '@/shared/lib/arrangement'
import { soundingLine, type LyricLine, type Span } from './lyric-lines'

export type SungPlace =
  | { readonly kind: 'line'; readonly line: LyricLine; readonly coming: LyricLine | undefined }
  | { readonly kind: 'wait'; readonly coming: LyricLine; readonly progress: number }

function comingAfter(
  performance: Performance,
  lineOf: ReadonlyMap<number, LyricLine>,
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
  performance: Performance,
  lines: readonly LyricLine[],
  at: { readonly bar: number; readonly played: Span; readonly written: Span },
  loop: BarRange | null,
): SungPlace | null {
  const lineOf = new Map<number, LyricLine>()
  for (const line of lines) for (const bar of line.bars) lineOf.set(bar, line)
  const lineAt = (played: number) => lineOf.get(writtenBarOf(performance, played))
  const next = comingAfter(performance, lineOf, at.bar, loop)
  const here = lineAt(at.bar)
  if (next && next.line !== here && soundingLine([next.line], at.written) === 0) {
    const coming = comingAfter(performance, lineOf, next.bar, loop)
    return { kind: 'line', line: next.line, coming: coming?.line }
  }
  if (here?.sung) return { kind: 'line', line: here, coming: next?.line }
  if (!next) return null
  let start = at.bar
  while (start > (loop?.first ?? 0) && !lineAt(start - 1)?.sung) start--
  const from = performance.bars[start]?.startTick ?? 0
  const reached = performance.bars[next.bar]?.startTick ?? 0
  const written = firstPlayedBar(performance, writtenBarOf(performance, next.bar)) ?? next.bar
  const word = next.line.words[0]?.[0]?.at ?? next.line.from
  const passage = loop ? loopTicks(performance, loop) : null
  const round = passage && next.bar <= at.bar ? passage.to - passage.from : 0
  const to = reached + word - (performance.bars[written]?.startTick ?? 0) + round
  const progress = to > from ? (at.played.to - from) / (to - from) : 1
  return { kind: 'wait', coming: next.line, progress: Math.min(1, Math.max(0, progress)) }
}
