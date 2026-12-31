import { extraShownIn, isSingleStaff, staffPlace, stavesInOrder } from '@piano/music/notation'
import type { Tick, ExtraStaff } from '@piano/music'
import {
  barAt,
  barsOf,
  isHandLayer,
  staffLayer,
  type Draft,
  type Layer,
  type NoteLayer,
} from '@/entities/piece'

export interface Rows {
  readonly staves: readonly { readonly extra?: ExtraStaff }[]
  readonly leadSheet: boolean
  readonly pianoAt?: number | undefined
}

interface Bars {
  readonly from: number
  readonly to: number
}

export function shownRows(draft: Rows): Layer[] {
  return [
    'chords',
    ...stavesInOrder(draft.staves, draft.pianoAt)
      .filter((staff) =>
        isSingleStaff(staff) && !draft.staves[staffPlace(staff)]?.extra ? true : !draft.leadSheet,
      )
      .map(staffLayer),
  ]
}

export function startsWithin(
  draft: Draft,
  { from, to }: Bars,
): (note: { readonly startTick: Tick }) => boolean {
  const bars = barsOf(draft)
  const start = bars[from]?.start ?? Infinity
  const end = bars[to + 1]?.start ?? Infinity
  return ({ startTick }) => startTick >= start && startTick < end
}

export function hasExtraIn(draft: Draft, place: number, bars: Bars): boolean {
  const staff = draft.staves[place]
  if (!staff?.extra) return false
  const { extra, notes } = staff
  return (
    barsOf(draft)
      .slice(bars.from, bars.to + 1)
      .some(({ index }) => extraShownIn(extra, index)) || notes.some(startsWithin(draft, bars))
  )
}

export type Stretch = Tick | { readonly from: Tick; readonly to: Tick }

export function standsIn(draft: Draft, layer: Layer, where: Stretch): boolean {
  if (layer === 'chords' || isHandLayer(layer)) return true
  const place = staffPlace(layer)
  if (!draft.staves[place]?.extra) return true
  const { from, to } = typeof where === 'number' ? { from: where, to: where } : where
  return hasExtraIn(draft, place, {
    from: barAt(draft, from).index,
    to: barAt(draft, Math.max(from, to - 1)).index,
  })
}

export const rowsIn = (draft: Draft, where: Stretch): Layer[] =>
  shownRows(draft).filter((row) => standsIn(draft, row, where))

export const topStaff = (draft: Rows): NoteLayer =>
  shownRows(draft).find((row): row is NoteLayer => row !== 'chords') ?? 'rh'

export const staffLeftFor = (draft: Rows): Layer => (draft.leadSheet ? topStaff(draft) : 'rh')
