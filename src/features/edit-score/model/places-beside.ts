import { barsOf, layerStaff, type Draft, type Splice, type StavesMoved } from '@/entities/piece'
import type { Tick } from '@piano/music'
import { isSingleStaff, singleStaff, staffPlace, type StaffId } from '@piano/music/notation'
import { topStaff } from './rows'

export interface PlaceBeside {
  readonly at: Tick
  readonly staff: StaffId
}
export type PlacesBeside = ReadonlyMap<string, PlaceBeside>

type Move = Splice | StavesMoved
interface Moving {
  readonly at: Tick
  readonly staff: StaffId | null
}

const spliced = (tick: Tick, { at, removed, inserted }: Splice): Tick =>
  tick >= at + removed ? tick + inserted - removed : Math.min(tick, at)

function movedBy(place: Moving, move: Move): Moving {
  if (!('staves' in move)) return { ...place, at: spliced(place.at, move) }
  if (place.staff === null || !isSingleStaff(place.staff)) return place
  const to = move.staves[staffPlace(place.staff)] ?? null
  return { ...place, staff: to === null ? null : singleStaff(to) }
}

function reversed(move: Move): Move {
  if (!('staves' in move)) return { ...move, removed: move.inserted, inserted: move.removed }
  const count = Math.max(0, ...move.staves.map((to) => (to ?? -1) + 1))
  return {
    staves: Array.from({ length: count }, (_, to) => {
      const from = move.staves.indexOf(to)
      return from < 0 ? null : from
    }),
  }
}

function movesSince(before: Draft, after: Draft): readonly Move[] {
  const was = before.moved ?? []
  const now = after.moved ?? []
  return was.every((move, i) => move === now[i]) ? now.slice(was.length) : []
}

function insideOf(draft: Draft, { at, staff }: Moving): PlaceBeside {
  const last = barsOf(draft).at(-1)
  return {
    at: last && at >= last.start + last.bar.ticks ? last.start : at,
    staff: staff ?? layerStaff(topStaff(draft)),
  }
}

export function createPlacesBeside() {
  const left = new WeakMap<Draft, PlacesBeside>()
  return (before: Draft, after: Draft, places: PlacesBeside): PlacesBeside => {
    left.set(before, places)
    const back = left.get(after)
    const moves = [
      ...movesSince(before, after),
      ...(back ? movesSince(after, before).map(reversed).reverse() : []),
    ]
    if (moves.length === 0) return places
    return new Map(
      [...places].map(([id, place]) => [
        id,
        back?.get(id) ?? insideOf(after, moves.reduce<Moving>(movedBy, place)),
      ]),
    )
  }
}
