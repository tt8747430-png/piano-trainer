import type { PedalEvent, PedalLevel, Tick } from '@/shared/lib/music'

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
    if (kind === 'down' && down === null) down = { tick, level }
    else if ((kind === 'up' || kind === 'change') && down !== null && tick > down.tick) {
      spans.push(span(down, tick))
      down = kind === 'change' ? { tick, level } : null
    } else if (kind === 'change' && down === null) down = { tick, level }
  }
  if (down !== null) spans.push(span(down, Infinity))
  return spans
}

export function pedalHeld(events: readonly PedalEvent[]): (start: Tick, end: Tick) => Tick | null {
  const spans = pedalSpans(events)
  return (start, end) =>
    spans.filter((span) => span.from < end && span.to > start).at(-1)?.to ?? null
}

export function pedalSpanAt(events: readonly PedalEvent[], tick: Tick): PedalSpan | null {
  return pedalSpans(events).find((span) => tick >= span.from && tick < span.to) ?? null
}
