import type { PlacedNote } from '@piano/music/arrangement'
import { voiceOf, type Tick } from '@piano/music'
import { isHandLayer, type Draft, type DraftSpan, type NoteLayer } from '@/entities/piece'
import { notesOf } from './notes'
import { endPlaceOf, endsElsewhere } from './moved-spans'
import { placeOf, spansOn, withSpans, type DraftCurve, type VoicePlace } from './spans'
import { tiesIn } from './ties-across'

function firstFrom(notes: readonly PlacedNote[], tick: Tick): number {
  let low = 0
  let high = notes.length
  while (low < high) {
    const middle = (low + high) >> 1
    if ((notes[middle]?.startTick ?? tick) < tick) low = middle + 1
    else high = middle
  }
  return low
}

function under(draft: Draft, slur: DraftSpan, layer = slur.layer): PlacedNote[] {
  const notes = notesOf(draft, layer)
  return notes.slice(firstFrom(notes, slur.from), firstFrom(notes, slur.to + 1))
}

const inVoiceOf = (slur: DraftSpan) => (n: PlacedNote) => voiceOf(n) === voiceOf(slur)

const onNotes = (notes: readonly PlacedNote[], slur: DraftSpan): boolean =>
  [slur.from, slur.to].every((tick) => notes.some((n) => n.startTick === tick))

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

function between(
  slur: DraftCurve,
  starts: readonly Tick[],
  ends: readonly Tick[] = starts,
): DraftCurve[] {
  const from = Math.min(...starts)
  const to = Math.max(...ends)
  if (from === slur.from && to === slur.to) return [slur]
  return from < to ? [{ ...slur, from, to }] : []
}

const startsOf = (notes: readonly PlacedNote[]): Tick[] => notes.map((n) => n.startTick)

function betweenPlaces(after: Draft, slur: DraftCurve): DraftCurve[] {
  const at = ({ layer, voice }: VoicePlace) =>
    startsOf(under(after, slur, layer).filter((n) => voiceOf(n) === voice))
  return between(slur, at(placeOf(slur)), at(endPlaceOf(slur)))
}

function fromItsGrace(before: Draft, after: Draft, slur: DraftCurve, grace: number): DraftCurve[] {
  const bears = (tick: Tick) =>
    notesOf(after, slur.layer).some(
      (n) => n.startTick === tick && n.marks?.grace?.[grace] !== undefined,
    )
  const from = bears(slur.from) ? slur.from : followed(before, after, placeOf(slur), slur.from)
  if (from === null || !bears(from)) return []
  const notes = under(after, { ...slur, from })
  const own = notes.filter(inVoiceOf(slur))
  const to = Math.max(...startsOf(notes.some((n) => n.startTick === slur.to) ? notes : own), from)
  return from === slur.from && to === slur.to ? [slur] : [{ ...slur, from, to }]
}

function withItsNotes(before: Draft, after: Draft, slur: DraftCurve): DraftCurve[] {
  const stood = under(before, slur)
  const own = stood.filter(inVoiceOf(slur))
  const now = under(after, slur)
  if (onNotes(own, slur))
    return between(
      slur,
      startsOf(
        now.filter(
          (n) =>
            inVoiceOf(slur)(n) ||
            own.some((each) => each.startTick === n.startTick && each.midi === n.midi),
        ),
      ),
    )
  return onNotes(stood, slur) ? between(slur, startsOf(now)) : [slur]
}

const endsOnRest = (draft: Draft, layer: NoteLayer): boolean =>
  spansOn(draft, layer).some((span) => span.kind === 'slur' && !onNotes(under(draft, span), span))

function placedOnNotes(
  after: Draft,
  slur: DraftCurve,
  endedOnRest: (layer: NoteLayer) => boolean,
): DraftCurve[] {
  const notes = under(after, slur)
  if (onNotes(notes, slur) || endedOnRest(slur.layer)) return [slur]
  const own = startsOf(notes.filter(inVoiceOf(slur)))
  return between(slur, new Set(own).size > 1 ? own : startsOf(notes))
}

function onOssiaNotes(
  after: Draft,
  span: Exclude<DraftSpan, { readonly kind: 'hairpin' }>,
): DraftSpan[] {
  const over = isHandLayer(span.layer) ? (after.ossia?.[span.layer] ?? []) : []
  const starts = startsOf(
    over.filter((n) => n.startTick >= span.from && n.startTick <= span.to && inVoiceOf(span)(n)),
  )
  if (span.kind === 'slur') return between(span, starts)
  return starts.includes(span.from) && starts.includes(span.to) ? [span] : []
}

const slurKey = (slur: DraftCurve): string =>
  [
    slur.layer,
    voiceOf(slur),
    slur.from,
    slur.to,
    slur.ossia,
    slur.grace,
    slur.endsOn,
    slur.endVoice,
  ].join()

function eachOnce(spans: readonly DraftSpan[]): readonly DraftSpan[] {
  const seen = new Set<string>()
  return spans.filter((span) => {
    if (span.kind !== 'slur') return true
    const key = slurKey(span)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function withSlursOnNotes(before: Draft, after: Draft): Draft {
  if (after === before) return after
  const stood = new Set(before.spans)
  const onRest = new Map<NoteLayer, boolean>()
  const endedOnRest = (layer: NoteLayer): boolean => {
    const known = onRest.get(layer) ?? endsOnRest(before, layer)
    onRest.set(layer, known)
    return known
  }
  const spans = after.spans.flatMap((span): DraftSpan[] => {
    if (span.kind === 'hairpin') return [span]
    if (span.ossia) return after.ossia === before.ossia ? [span] : onOssiaNotes(after, span)
    const stands = stood.has(span)
    const untouched = [span.layer, endPlaceOf(span).layer].every(
      (layer) => notesOf(before, layer) === notesOf(after, layer),
    )
    if (untouched) return [span]
    if (span.kind === 'noteLine') return stands ? onItsNotes(before, after, span) : [span]
    if (span.kind === 'tie') return tiesIn(after, span).length > 0 ? [span] : []
    if (span.grace !== undefined) return fromItsGrace(before, after, span, span.grace)
    if (endsElsewhere(span)) return betweenPlaces(after, span)
    return stands ? withItsNotes(before, after, span) : placedOnNotes(after, span, endedOnRest)
  })
  return withSpans(after, eachOnce(spans))
}
