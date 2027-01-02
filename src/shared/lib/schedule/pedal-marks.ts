import type { NoteHand } from '@piano/music/arrangement'
import {
  ofPedal,
  partitionPoint,
  type PedalEvent,
  type PedalLevel,
  type SidePedal,
  type Tick,
} from '@piano/music'

interface PedalSpan {
  readonly from: Tick
  readonly to: Tick
  readonly level?: PedalLevel
}

export function pedalSpans(events: readonly PedalEvent[], pedal?: SidePedal): PedalSpan[] {
  const spans: PedalSpan[] = []
  let down: { tick: Tick; level: PedalLevel | undefined } | null = null
  const span = (from: NonNullable<typeof down>, to: Tick): PedalSpan =>
    from.level === undefined ? { from: from.tick, to } : { from: from.tick, to, level: from.level }
  for (const { tick, kind, level } of ofPedal(events, pedal).toSorted((a, b) => a.tick - b.tick)) {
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
  const caught = pedalSpans(events, 'sostenuto')
  return (start, end) => {
    const span = spans[partitionPoint(spans, ({ from }) => from < end) - 1]
    const lifted = span && span.to > start ? Math.min(span.to, last) : undefined
    const rings =
      lifted === undefined || lifted <= end
        ? lifted
        : Math.round(end + (lifted - end) * (span?.level ?? 1))
    const held = caught.find((each) => start <= each.from && each.from < end)
    const until = [rings, held && Math.min(held.to, last)].filter((each) => each !== undefined)
    return until.length > 0 ? Math.max(...until) : null
  }
}

export function pedalledIn(
  notes: readonly { readonly hand: NoteHand }[],
): (note: { readonly hand: NoteHand }) => boolean {
  const hasPiano = notes.some(({ hand }) => hand !== 'staff')
  return ({ hand }) => !hasPiano || hand !== 'staff'
}

export const UNA_CORDA = 0.8

export function softPedal(events: readonly PedalEvent[]): (tick: Tick) => number {
  const spans = pedalSpans(events, 'una-corda')
  return (tick) => (spans.some(({ from, to }) => tick >= from && tick < to) ? UNA_CORDA : 1)
}

export function pedalSpanAt(events: readonly PedalEvent[], tick: Tick): PedalSpan | null {
  return pedalSpans(events).find((span) => tick >= span.from && tick < span.to) ?? null
}
