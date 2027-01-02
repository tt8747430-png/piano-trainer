import { sameValue } from '@/shared/lib'
import type { ExtraSide, ExtraStaff } from '@piano/music'
import {
  isHandLayer,
  isUsedElsewhere,
  movementsRestaffed,
  runsWith,
  runsWithout,
  type Draft,
  type DraftStaff,
  type HandId,
  type Layer,
} from '@/entities/piece'
import { isSingleStaff, singleStaff, staffPlace, type SingleStaff } from '@piano/music/notation'
import type { BarRange } from './bars'
import { chosenBars } from './form-edits'
import { withNotes } from './notes'
import type { EditorState } from './state'
import { removeStaff } from './staves'
import { clefAt } from './clefs'
import { barsSpan } from './timeline'
import { hasExtraIn, standsIn, startsWithin } from './rows'

const runOf = ({ from, to }: BarRange) => ({ first: from, last: to })

const placeOf = (draft: Draft, hand: HandId, side: ExtraSide): number =>
  draft.staves.findIndex(({ extra }) => extra?.hand === hand && extra.side === side)

const withExtra = (draft: Draft, place: number, bars: ExtraStaff['bars']): Draft => ({
  ...draft,
  staves: draft.staves.map((staff, at) =>
    at === place && staff.extra ? { ...staff, extra: { ...staff.extra, bars } } : staff,
  ),
})

export function addExtraStaff(draft: Draft, range: BarRange, hand: HandId, side: ExtraSide): Draft {
  if (draft.leadSheet) return draft
  const place = placeOf(draft, hand, side)
  const extra = draft.staves[place]?.extra
  if (extra) {
    const bars = runsWith(extra.bars, runOf(range))
    return sameValue(bars, extra.bars) ? draft : withExtra(draft, place, bars)
  }
  const added: DraftStaff = {
    clef: clefAt(draft, range.from, hand),
    extra: { hand, side, bars: [runOf(range)] },
    notes: [],
  }
  const withAdded = (movement: Draft, staff: DraftStaff): Draft => ({
    ...movement,
    staves: [...movement.staves, staff],
  })
  return movementsRestaffed(
    draft,
    withAdded(draft, added),
    (from) => from,
    (movement) => withAdded(movement, { ...added, extra: { hand, side, bars: [] } }),
  )
}

export const extraLayer = (
  draft: Draft,
  hand: HandId,
  side: ExtraSide,
): SingleStaff | undefined => {
  const place = placeOf(draft, hand, side)
  return place < 0 ? undefined : singleStaff(place)
}

export function extraStavesIn(state: EditorState): readonly SingleStaff[] {
  const { draft, layer } = state
  const range = chosenBars(state)
  const shown = draft.staves.flatMap((_, place) =>
    hasExtraIn(draft, place, range) ? [singleStaff(place)] : [],
  )
  const own = shown.filter((staff) => staff === layer)
  return own.length > 0 ? own : shown
}

export const extraNotesIn = (state: EditorState): number => {
  const inBars = startsWithin(state.draft, chosenBars(state))
  return extraStavesIn(state)
    .flatMap((staff) => state.draft.staves[staffPlace(staff)]?.notes ?? [])
    .filter(inBars).length
}

function removedFrom(draft: Draft, staff: SingleStaff, range: BarRange): Draft {
  const place = staffPlace(staff)
  const held = draft.staves[place]
  const span = barsSpan(draft, range)
  if (!held?.extra || !span) return draft
  const bars = runsWithout(held.extra.bars, runOf(range))
  const notes = held.notes.filter((note) => !startsWithin(draft, range)(note))
  if (bars.length === 0 && notes.length === 0 && !isUsedElsewhere(draft, place))
    return removeStaff(draft, place)
  const inside = (tick: number) => tick >= span.from && tick < span.to
  return {
    ...withNotes(withExtra(draft, place, bars), staff, notes),
    spans: draft.spans.filter((each) => each.layer !== staff || !inside(each.from)),
    rests: draft.rests.filter((rest) => rest.layer !== staff || !inside(rest.startTick)),
  }
}

export function removeExtraStaves(state: EditorState): Pick<EditorState, 'draft' | 'layer'> {
  const range = chosenBars(state)
  const { draft, layer } = state
  return extraStavesIn(state)
    .toSorted((a, b) => staffPlace(b) - staffPlace(a))
    .reduce<Pick<EditorState, 'draft' | 'layer'>>(
      (now, staff) => {
        const next = removedFrom(now.draft, staff, range)
        const gone = next.staves.length < now.draft.staves.length
        const at = isSingleStaff(now.layer) ? staffPlace(now.layer) : -1
        return {
          draft: next,
          layer: gone && at > staffPlace(staff) ? singleStaff(at - 1) : now.layer,
        }
      },
      { draft, layer: extraHand(draft, layer) ?? layer },
    )
}

const extraHand = (draft: Draft, layer: Layer): HandId | undefined =>
  layer === 'chords' || isHandLayer(layer)
    ? undefined
    : draft.staves[staffPlace(layer)]?.extra?.hand

export function onStandingStaff(state: EditorState): EditorState {
  const { draft, layer, caret, selection } = state
  const hand = selection === null ? extraHand(draft, layer) : undefined
  if (hand === undefined || standsIn(draft, layer, caret)) return state
  return { ...state, layer: hand, chordNote: null, struck: null }
}
