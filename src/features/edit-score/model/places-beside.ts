import {
  barsOf,
  flowOf,
  layerStaff,
  type Draft,
  type FlowId,
  type MusicMoved,
} from '@/entities/piece'
import type { Tick } from '@piano/music'
import { isSingleStaff, singleStaff, staffPlace, type StaffId } from '@piano/music/notation'
import { topStaff } from './rows'

export interface PlaceBeside {
  readonly flow: FlowId
  readonly at: Tick
  readonly staff: StaffId
}
export type PlacesBeside = ReadonlyMap<string, PlaceBeside>

interface Moving extends Omit<PlaceBeside, 'staff'> {
  readonly staff: StaffId | null
}
interface Step {
  readonly shown: FlowId
  readonly place: Moving
}

function forth({ shown, place }: Step, move: MusicMoved): Step {
  if ('from' in move) {
    const later = place.flow === move.from && place.at >= move.start
    return {
      shown: move.to,
      place: later ? { ...place, flow: move.to, at: place.at - move.start } : place,
    }
  }
  if (place.flow !== shown) return { shown, place }
  if ('staves' in move) {
    if (place.staff === null || !isSingleStaff(place.staff)) return { shown, place }
    const to = move.staves[staffPlace(place.staff)] ?? null
    return { shown, place: { ...place, staff: to === null ? null : singleStaff(to) } }
  }
  const { at, removed, inserted } = move
  const tick = place.at >= at + removed ? place.at + inserted - removed : Math.min(place.at, at)
  return { shown, place: { ...place, at: tick } }
}

function back(step: Step, move: MusicMoved): Step {
  const { place } = step
  if ('from' in move) {
    const joins = place.flow === move.to
    return {
      shown: move.from,
      place: joins ? { ...place, flow: move.from, at: place.at + move.start } : place,
    }
  }
  if (!('staves' in move))
    return forth(step, { ...move, removed: move.inserted, inserted: move.removed })
  const count = Math.max(0, ...move.staves.map((to) => (to ?? -1) + 1))
  const were = Array.from({ length: count }, (_, to) => move.staves.indexOf(to))
  return forth(step, { staves: were.map((from) => (from < 0 ? null : from)) })
}

function movesSince(before: Draft, after: Draft): readonly MusicMoved[] {
  const was = before.moved ?? []
  const now = after.moved ?? []
  return was.every((move, i) => move === now[i]) ? now.slice(was.length) : []
}

function insideOf(draft: Draft, { flow, at, staff }: Moving): PlaceBeside {
  const last = flow === flowOf(draft).id ? barsOf(draft).at(-1) : undefined
  return {
    flow,
    at: last && at >= last.start + last.bar.ticks ? last.start : at,
    staff: staff ?? layerStaff(topStaff(draft)),
  }
}

export function createPlacesBeside() {
  const left = new WeakMap<Draft, PlacesBeside>()
  return (before: Draft, after: Draft, places: PlacesBeside): PlacesBeside => {
    left.set(before, places)
    const known = left.get(after)
    const ahead = movesSince(before, after)
    const behind = known ? movesSince(after, before).toReversed() : []
    if (ahead.length + behind.length === 0) return places
    const moved = (place: PlaceBeside) => {
      const start: Step = { shown: flowOf(before).id, place }
      return insideOf(after, behind.reduce(back, ahead.reduce(forth, start)).place)
    }
    return new Map([...places].map(([id, place]) => [id, known?.get(id) ?? moved(place)]))
  }
}
