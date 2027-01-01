import type { PlacedNote } from '@piano/music/arrangement'
import { isCurve, tiedPitches, voiceOf } from '@piano/music'
import type { Draft, DraftSpan, NoteLayer } from '@/entities/piece'
import { chosenNotes, heldNotes } from './chosen'
import { selectedStaves } from './chord-note'
import { selectionSpan } from './caret-moves'
import { endPlaceOf, spanBetween } from './moved-spans'
import { notesOf, tieNotes } from './notes'
import { sameCurve, sameInstrument } from './slurs-across'
import type { EditorState } from './state'

interface Placed {
  readonly layer: NoteLayer
  readonly note: PlacedNote
}

interface Pair {
  readonly start: Placed
  readonly end: Placed
}

export const tiesIn = (draft: Draft, span: DraftSpan): readonly unknown[] =>
  isCurve(span)
    ? tiedPitches(span, notesOf(draft, span.layer), notesOf(draft, endPlaceOf(span).layer))
    : []

const placed = (layer: NoteLayer, notes: readonly PlacedNote[]): Placed[] =>
  notes.map((note) => ({ layer, note }))

const nextOf = (draft: Draft, start: Placed, among: readonly Placed[]): Placed | undefined =>
  among
    .filter(
      ({ layer, note }) =>
        note.midi === start.note.midi &&
        note.startTick > start.note.startTick &&
        (layer === start.layer || sameInstrument(draft, start.layer, layer)),
    )
    .toSorted((a, b) => a.note.startTick - b.note.startTick)[0]

const pairsIn = (
  draft: Draft,
  starts: readonly Placed[],
  among: readonly Placed[],
): readonly Pair[] =>
  starts.flatMap((start) => {
    const end = nextOf(draft, start, among)
    return end ? [{ start, end }] : []
  })

const isHeldOn = ({ start, end }: Pair): boolean =>
  start.layer === end.layer &&
  voiceOf(start.note) === voiceOf(end.note) &&
  start.note.startTick + start.note.durationTicks === end.note.startTick

function pairsChosen(state: EditorState): readonly Pair[] {
  const { draft, layer, selection, voice } = state
  if (layer === 'chords') return []
  if (selection) {
    const { from, to } = selectionSpan(selection)
    const chosen = selectedStaves(draft, layer, selection).flatMap((staff) =>
      placed(
        staff,
        notesOf(draft, staff).filter((n) => n.startTick >= from && n.startTick < to),
      ),
    )
    return pairsIn(draft, chosen, chosen)
  }
  const held = heldNotes(state)
  const own = held.filter((n) => voiceOf(n) === voice)
  if (tieNotes(draft, layer, state.caret) !== draft) return []
  return (own.length > 0 ? own : held).flatMap((note) =>
    pairsIn(
      draft,
      placed(layer, [note]),
      placed(
        layer,
        notesOf(draft, layer).filter((n) => voiceOf(n) === voiceOf(note)),
      ),
    ),
  )
}

function graceTies(state: EditorState): DraftSpan[] {
  const { draft, layer } = state
  if (layer === 'chords' || !state.grace) return []
  return chosenNotes(state).flatMap((note) =>
    (note.marks?.grace ?? []).flatMap((_, grace) => {
      const place = { layer, voice: voiceOf(note) }
      const at = note.startTick
      const tie = spanBetween({ kind: 'tie', layer, from: at, to: at, grace }, place, place)
      return tie && tiesIn(draft, tie).length > 0 ? [tie] : []
    }),
  )
}

function tieBetween({ start, end }: Pair): DraftSpan[] {
  const tie = spanBetween(
    { kind: 'tie', layer: start.layer, from: start.note.startTick, to: end.note.startTick },
    { layer: start.layer, voice: voiceOf(start.note) },
    { layer: end.layer, voice: voiceOf(end.note) },
  )
  return tie ? [tie] : []
}

export function tiesAcross(state: EditorState): readonly DraftSpan[] {
  const pairs = pairsChosen(state)
  const ties = state.grace
    ? graceTies(state)
    : pairs.every(isHeldOn)
      ? []
      : pairs.flatMap(tieBetween)
  return ties.filter((tie, index) => ties.findIndex(sameCurve(tie)) === index)
}
