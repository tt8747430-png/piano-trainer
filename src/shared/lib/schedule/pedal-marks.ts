import type { PedalEvent, PedalLevel, Tick } from '@piano/music'

export interface PedalSpan {
  readonly from: Tick
  readonly to: Tick
  readonly level?: PedalLevel
}

export function pedalSpans(events: readonly PedalEvent[]): PedalSpan[] {
  const spans: PedalSpan[] = []
  let down: { tick: Tick; level: PedalLevel | undefined } | null = null
  const span = (from: NonNullable<typeof down>, to: Tick): PedalSpan =>
    from.level === undefined ? { from: from.tick, to } : { from: from.tick, to, level: from.level }
  for (const { tick, kind, level } of events.toSorted((a, b) => a.tick - b.tick)) {
    if (down === null) {
      if (kind !== 'up') down = { tick, level }
    } else if (tick > down.tick) {
      spans.push(span(down, tick))
      down = kind === 'up' ? null : { tick, level }
    }
  }
  if (down !== null) spans.push(span(down, Infinity))
  return spans
}

export function pedalHeld(
  events: readonly PedalEvent[],
  last: Tick,
): (start: Tick, end: Tick) => Tick | null {
  const spans = pedalSpans(events)
  return (start, end) => {
    const span = spans.findLast((each) => each.from < end && each.to > start)
    if (!span) return null
    const lifted = Math.min(span.to, last)
    return lifted > end ? Math.round(end + (lifted - end) * (span.level ?? 1)) : lifted
  }
}

export function pedalSpanAt(events: readonly PedalEvent[], tick: Tick): PedalSpan | null {
  return pedalSpans(events).find((span) => tick >= span.from && tick < span.to) ?? null
}
