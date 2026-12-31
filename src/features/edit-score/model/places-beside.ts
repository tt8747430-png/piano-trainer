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
export interface PlaceMoved extends PlaceBeside {
  readonly gone: boolean
}

interface Moving extends Omit<PlaceBeside, 'staff'> {
  readonly staff: StaffId | null
  readonly gone: boolean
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
  if (place.at < at) return { shown, place }
  return place.at >= at + removed
    ? { shown, place: { ...place, at: place.at + inserted - removed } }
    : { shown, place: { ...place, at, gone: true } }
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

function insideOf(draft: Draft, { flow, at, staff, gone }: Moving): PlaceMoved {
  const last = flow === flowOf(draft).id ? barsOf(draft).at(-1) : undefined
  return {
    flow,
    at: last && at >= last.start + last.bar.ticks ? last.start : at,
    staff: staff ?? layerStaff(topStaff(draft)),
    gone: gone || staff === null,
  }
}

export function placesMoved(
  before: Draft,
  after: Draft,
  returning: boolean,
): ((place: PlaceBeside) => PlaceMoved) | null {
  const ahead = movesSince(before, after)
  const behind = returning ? movesSince(after, before).toReversed() : []
  if (ahead.length + behind.length === 0) return null
  return (place) => {
    const start: Step = { shown: flowOf(before).id, place: { ...place, gone: false } }
    return insideOf(after, behind.reduce(back, ahead.reduce(forth, start)).place)
  }
}
