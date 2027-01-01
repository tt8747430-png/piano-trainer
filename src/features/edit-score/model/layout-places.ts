import {
  barsOf,
  countedRef,
  isNoteLayer,
  movesCarried,
  type Draft,
  type NoteLayer,
} from '@/entities/piece'
import type { Tick } from '@piano/music'
import { chordRef, isPedalMark, noteRef, pedalMarkOf } from '@piano/music/notation'
import { holdsMark } from './note-marks'
import { notesOf } from './notes'
import { spanKindOf, spansOn } from './spans'
import type { TickSpan } from './state'

function isMarked(draft: Draft, ref: string, part: string): boolean {
  const counted = countedRef(ref)
  if (counted?.by !== 'tick') return false
  const { name, at } = counted
  if (isPedalMark(part))
    return draft.pedal.some((event) => event.tick === at && pedalMarkOf(event.pedal) === part)
  if (ref === chordRef(at))
    return barsOf(draft).some(({ start, bar }) => bar.chords.some((each) => start + each.at === at))
  if (!isNoteLayer(name)) return false
  const line = spanKindOf(part)
  if (line) return spansOn(draft, name).some((span) => span.kind === line && span.from === at)
  return [...notesOf(draft, name), ...draft.rests.filter((rest) => rest.layer === name)].some(
    (each) => each.startTick === at && holdsMark(each.marks, part),
  )
}

export const placesOfMarksLeft = (before: Draft, after: Draft): Draft =>
  movesCarried(after, (ref, part) =>
    isMarked(after, ref, part) || !isMarked(before, ref, part) ? ref : null,
  )

export const placesCarried = (
  draft: Draft,
  from: string,
  to: string,
  isOwn: (part: string) => boolean = () => true,
): Draft =>
  from === to
    ? draft
    : movesCarried(draft, (ref, part) => {
        if (!isOwn(part)) return ref
        if (ref === from) return to
        return ref === to ? null : ref
      })

export const placesShifted = (draft: Draft, layer: NoteLayer, span: TickSpan, by: Tick): Draft =>
  movesCarried(draft, (ref) => {
    const counted = countedRef(ref)
    if (counted?.name !== layer) return ref
    const { at } = counted
    if (at >= span.from && at < span.to) return noteRef(layer, at + by)
    return at >= span.from + by && at < span.to + by ? null : ref
  })
