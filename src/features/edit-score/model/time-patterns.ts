import { announcedMeters, barTicks, type Meter } from '@piano/music'
import { barsOf, forcesOf, type Draft } from '@/entities/piece'

export interface TimePattern {
  readonly from: number
  readonly to: number
  readonly counted: number
  readonly meters: readonly Meter[]
  readonly turns: boolean
}

export function timePattern(draft: Draft, bar: number): TimePattern | null {
  const bars = barsOf(draft)
  const announced = announcedMeters(bars.map((each) => each.bar.meterChange))
  const meters = announced[bar]
  if (!meters || meters.length === 0) return null
  const from = announced.indexOf(meters)
  const to = announced.lastIndexOf(meters)
  const forces = forcesOf(draft)
  const pickup = from === 0 && (bars[0]?.bar.ticks ?? 0) < barTicks(draft.meter)
  const counted = pickup ? 1 : from
  const turns = forces
    .slice(counted, to + 1)
    .every(({ meter }, at) => meter === meters[at % meters.length])
  return { from, to, counted, meters, turns }
}

export function nextInTurn(draft: Draft): Meter | null {
  const last = barsOf(draft).length - 1
  const pattern = timePattern(draft, last)
  if (!pattern?.turns) return null
  return pattern.meters[(last + 1 - pattern.counted) % pattern.meters.length] ?? null
}
