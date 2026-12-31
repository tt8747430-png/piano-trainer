import { voiceOf, type Tick } from '@piano/music'
import type { Draft, DraftSpan } from '@/entities/piece'
import { notesOf } from './notes'
import { endPlaceOf, endsElsewhere, placeOf, type VoicePlace } from './moved-spans'
import { withSpans } from './spans'
import { tiesIn } from './ties-across'

const under = (draft: Draft, slur: DraftSpan) =>
  notesOf(draft, slur.layer).filter((n) => n.startTick >= slur.from && n.startTick <= slur.to)

function followed(
  before: Draft,
  after: Draft,
  { layer, voice }: VoicePlace,
  tick: Tick,
): Tick | null {
  const sung = (draft: Draft) => notesOf(draft, layer).filter((n) => voiceOf(n) === voice)
  const now = sung(after)
  if (now.some((n) => n.startTick === tick)) return tick
  const was = sung(before)
  const moved = now.filter(
    (n) =>
      was.some((each) => each.startTick === tick && each.midi === n.midi) &&
      !was.some((each) => each.startTick === n.startTick && each.midi === n.midi),
  )
  return moved.length === 1 ? (moved[0]?.startTick ?? null) : null
}

function onItsNotes(before: Draft, after: Draft, line: DraftSpan): DraftSpan[] {
  const from = followed(before, after, placeOf(line), line.from)
  const to = followed(before, after, endPlaceOf(line), line.to)
  if (from === line.from && to === line.to) return [line]
  return from !== null && to !== null && from < to ? [{ ...line, from, to }] : []
}

function betweenPlaces(after: Draft, slur: DraftSpan): DraftSpan[] {
  const at = ({ layer, voice }: VoicePlace) =>
    notesOf(after, layer)
      .filter((n) => voiceOf(n) === voice && n.startTick >= slur.from && n.startTick <= slur.to)
      .map((n) => n.startTick)
  const from = Math.min(...at(placeOf(slur)))
  const to = Math.max(...at(endPlaceOf(slur)))
  if (from === slur.from && to === slur.to) return [slur]
  return from < to ? [{ ...slur, from, to }] : []
}

export function withSlursOnNotes(before: Draft, after: Draft): Draft {
  if (after === before) return after
  const stood = new Set(before.spans)
  const spans = after.spans.flatMap((span) => {
    if (
      span.kind === 'hairpin' ||
      span.ossia ||
      (span.kind === 'slur' && (span.grace !== undefined || !stood.has(span)))
    )
      return [span]
    const untouched = [span.layer, endPlaceOf(span).layer].every(
      (layer) => notesOf(before, layer) === notesOf(after, layer),
    )
    if (untouched) return [span]
    if (span.kind === 'noteLine') return stood.has(span) ? onItsNotes(before, after, span) : [span]
    if (span.kind === 'tie') return tiesIn(after, span).length > 0 ? [span] : []
    if (endsElsewhere(span)) return betweenPlaces(after, span)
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
