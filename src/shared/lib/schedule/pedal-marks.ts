import type { PedalEvent, Tick } from '@/shared/lib/music'

export interface PedalSpan {
  readonly from: Tick
  readonly to: Tick
}

export function pedalSpans(events: readonly PedalEvent[]): PedalSpan[] {
  const spans: PedalSpan[] = []
  let down: Tick | null = null
  for (const { tick, kind } of events.toSorted((a, b) => a.tick - b.tick)) {
    if (kind === 'down' && down === null) down = tick
    else if ((kind === 'up' || kind === 'change') && down !== null && tick > down) {
      spans.push({ from: down, to: tick })
      down = kind === 'change' ? tick : null
    } else if (kind === 'change' && down === null) down = tick
  }
  if (down !== null) spans.push({ from: down, to: Infinity })
  return spans
}

export function pedalHeld(events: readonly PedalEvent[]): (tick: Tick) => Tick | null {
  const spans = pedalSpans(events)
  return (tick) => spans.find((span) => tick >= span.from && tick < span.to)?.to ?? null
}

export function pedalSpanAt(events: readonly PedalEvent[], tick: Tick): PedalSpan | null {
  return pedalSpans(events).find((span) => tick >= span.from && tick < span.to) ?? null
}
