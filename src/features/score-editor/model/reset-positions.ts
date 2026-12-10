import { BAR_MARK_KINDS, barMarkKey, REST_PLACE } from '@/shared/lib/notation'
import type { BarRange } from './bars'
import type { Draft, DraftNote } from './draft'
import { chosenBars } from './form-edits'
import type { EditorState } from './state'
import { barsOf } from './timeline'

function placedBack(n: DraftNote): DraftNote {
  if (n.marks?.offsets === undefined && n.marks?.shifts === undefined) return n
  const { offsets: _offsets, shifts: _shifts, ...marks } = n.marks
  const { marks: _marks, ...plain } = n
  return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
}

export function positionsReset(draft: Draft, { from, to }: BarRange): Draft {
  const bars = barsOf(draft).slice(from, to + 1)
  const first = bars[0]
  const last = bars.at(-1)
  if (first === undefined || last === undefined) return draft
  const end = last.start + last.bar.ticks
  const inside = (tick: number) => tick >= first.start && tick < end
  const back = (notes: readonly DraftNote[]) => {
    const next = notes.map((n) => (inside(n.startTick) ? placedBack(n) : n))
    return next.some((n, i) => n !== notes[i]) ? next : notes
  }
  const staves = draft.staves.map((staff) => {
    const notes = back(staff.notes)
    return notes === staff.notes ? staff : { ...staff, notes }
  })
  const rh = back(draft.hands.rh)
  const lh = back(draft.hands.lh)
  const pedal = draft.pedal.map((event) => {
    if (event.place === undefined || !inside(event.tick)) return event
    const { place: _place, ...rest } = event
    return rest
  })
  const barKeys = new Set(
    bars.flatMap(({ index }) => [
      `b${index}`,
      ...BAR_MARK_KINDS.map((kind) => barMarkKey(kind, index)),
    ]),
  )
  const shifts = draft.layout?.labelShifts ?? {}
  const kept = Object.fromEntries(
    Object.entries(shifts).filter(([key]) => {
      const [, , tick = /^chord(\d+)$/.exec(key)?.[1]] = REST_PLACE.exec(key) ?? []
      return !barKeys.has(key) && (tick === undefined || !inside(Number(tick)))
    }),
  )
  const changed =
    staves.some((staff, i) => staff !== draft.staves[i]) ||
    rh !== draft.hands.rh ||
    lh !== draft.hands.lh ||
    pedal.some((event, i) => event !== draft.pedal[i]) ||
    Object.keys(kept).length !== Object.keys(shifts).length
  if (!changed) return draft
  const { labelShifts: _was, ...layout } = draft.layout ?? {}
  const nextLayout = Object.keys(kept).length > 0 ? { ...layout, labelShifts: kept } : layout
  const { layout: _layout, ...rest } = draft
  return {
    ...rest,
    staves,
    hands: { ...draft.hands, rh, lh },
    pedal,
    ...(Object.keys(nextLayout).length > 0 ? { layout: nextLayout } : {}),
  }
}

export const canResetPositions = (state: EditorState): boolean =>
  positionsReset(state.draft, chosenBars(state)) !== state.draft
