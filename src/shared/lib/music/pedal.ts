import type { Pedal } from './marks'
import { TICKS_PER_BEAT, type Tick } from './time'

interface PedalPlace {
  readonly x: number
  readonly y: number
}

export const PEDAL_LEVELS = [0.25, 0.5, 0.75] as const
export type PedalLevel = (typeof PEDAL_LEVELS)[number]

export interface PedalEvent {
  readonly tick: Tick
  readonly kind: Pedal
  readonly place?: PedalPlace
  readonly level?: PedalLevel
}

const CHANGE_REACH = TICKS_PER_BEAT / 8

export function pedalLine(events: readonly PedalEvent[]): PedalEvent[] {
  const presses = events.filter((event) => event.kind === 'down').map((event) => event.tick)
  const byTick = new Map<Tick, Set<Pedal>>()
  const places = new Map<Tick, PedalPlace>()
  const levels = new Map<Tick, PedalLevel>()
  for (const { tick, kind, place, level } of events) {
    const at =
      kind === 'up'
        ? (presses
            .filter((press) => press >= tick && press - tick <= CHANGE_REACH)
            .sort((a, b) => a - b)[0] ?? tick)
        : tick
    byTick.set(at, (byTick.get(at) ?? new Set()).add(kind))
    if (place && !places.has(at)) places.set(at, place)
    if (level !== undefined && kind !== 'up' && !levels.has(at)) levels.set(at, level)
  }
  return [...byTick]
    .sort(([a], [b]) => a - b)
    .map(([tick, kinds]) => {
      const kind: Pedal =
        kinds.has('change') || (kinds.has('up') && kinds.has('down'))
          ? 'change'
          : kinds.has('down')
            ? 'down'
            : 'up'
      const level = kind === 'up' ? undefined : levels.get(tick)
      return {
        tick,
        ...(places.has(tick) ? { place: places.get(tick) } : {}),
        kind,
        ...(level === undefined ? {} : { level }),
      }
    })
}
