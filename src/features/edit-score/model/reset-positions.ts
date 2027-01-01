import type { PlacedNote } from '@piano/music/arrangement'
import { barRef } from '@piano/music/notation'
import type { BarRange } from './bars'
import {
  barsOf,
  countedRef,
  formatOf,
  withLayoutFormat,
  type Draft,
  type LayoutFormat,
  type LayoutRef,
} from '@/entities/piece'
import { chosenBars } from './form-edits'
import type { EditorState } from './state'
import { withNoteMark } from './note-marks'
import { barsSpan } from './timeline'

export function positionsReset(draft: Draft, range: BarRange, layout: LayoutRef): Draft {
  const span = barsSpan(draft, range)
  if (span === null) return draft
  const inside = (tick: number) => tick >= span.from && tick < span.to
  const back = (notes: readonly PlacedNote[]) => {
    const next = notes.map((n) =>
      inside(n.startTick) && n.marks?.offset ? withNoteMark(n, 'offset', null) : n,
    )
    return next.some((n, i) => n !== notes[i]) ? next : notes
  }
  const staves = draft.staves.map((staff) => {
    const notes = back(staff.notes)
    return notes === staff.notes ? staff : { ...staff, notes }
  })
  const rh = back(draft.hands.rh)
  const lh = back(draft.hands.lh)
  const pedal = draft.pedal.map((event) => {
    if (event.offset === undefined || !inside(event.tick)) return event
    const { offset: _offset, ...rest } = event
    return rest
  })
  const spans = draft.spans.map((span) => {
    if (span.offset === undefined || !inside(span.from)) return span
    const { offset: _offset, ...rest } = span
    return rest
  })
  const rests = draft.rests.map((rest) => {
    if (!rest.marks.offset || !inside(rest.startTick)) return rest
    const { offset: _offset, ...marks } = rest.marks
    return { ...rest, marks }
  })
  const bars = new Set(
    barsOf(draft)
      .slice(range.from, range.to + 1)
      .map(({ index }) => barRef(index)),
  )
  const { moves = {}, ...format }: LayoutFormat = formatOf(draft.layouts, layout) ?? {}
  const kept = Object.fromEntries(
    Object.entries(moves).filter(([ref]) => {
      const counted = countedRef(ref)
      return !bars.has(ref) && !(counted?.by === 'tick' && inside(counted.at))
    }),
  )
  const changed =
    staves.some((staff, i) => staff !== draft.staves[i]) ||
    rh !== draft.hands.rh ||
    lh !== draft.hands.lh ||
    pedal.some((event, i) => event !== draft.pedal[i]) ||
    spans.some((span, i) => span !== draft.spans[i]) ||
    rests.some((rest, i) => rest !== draft.rests[i]) ||
    Object.keys(kept).length !== Object.keys(moves).length
  if (!changed) return draft
  const placed = Object.keys(kept).length > 0 ? { ...format, moves: kept } : format
  return {
    ...draft,
    layouts: withLayoutFormat(draft.layouts, layout, placed),
    staves,
    hands: { ...draft.hands, rh, lh },
    pedal,
    spans,
    rests,
  }
}

export const canResetPositions = (state: EditorState): boolean =>
  positionsReset(state.draft, chosenBars(state), state.layoutRef) !== state.draft
