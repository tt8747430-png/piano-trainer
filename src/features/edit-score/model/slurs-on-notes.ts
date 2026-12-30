import { voiceOf, type Tick } from '@piano/music'
import type { Draft, DraftSpan } from '@/entities/piece'
import { notesOf } from './notes'
import { withSpans } from './spans'

const under = (draft: Draft, slur: DraftSpan) =>
  notesOf(draft, slur.layer).filter((n) => n.startTick >= slur.from && n.startTick <= slur.to)

export function withSlursOnNotes(before: Draft, after: Draft): Draft {
  if (after === before) return after
  const stood = new Set(before.spans)
  const spans = after.spans.flatMap((span) => {
    if (span.kind !== 'slur' || span.ossia || span.grace !== undefined || !stood.has(span))
      return [span]
    if (notesOf(before, span.layer) === notesOf(after, span.layer)) return [span]
    const own = under(before, span).filter((n) => voiceOf(n) === voiceOf(span))
    const stoodAt = (tick: Tick) => own.some((n) => n.startTick === tick)
    if (!stoodAt(span.from) || !stoodAt(span.to)) return [span]
    const now = under(after, span)
      .filter(
        (n) =>
          voiceOf(n) === voiceOf(span) ||
          own.some((each) => each.startTick === n.startTick && each.midi === n.midi),
      )
      .map((n) => n.startTick)
    const from = Math.min(...now)
    const to = Math.max(...now)
    if (from === span.from && to === span.to) return [span]
    return from < to ? [{ ...span, from, to }] : []
  })
  return withSpans(after, spans)
}
