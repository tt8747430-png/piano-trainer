import type { Pedal } from './marks'
import { TICKS_PER_BEAT, type Tick } from './time'

export interface PedalPlace {
  readonly x: number
  readonly y: number
}

export interface PedalEvent {
  readonly tick: Tick
  readonly kind: Pedal
  readonly place?: PedalPlace
}

const CHANGE_REACH = TICKS_PER_BEAT / 8

export function pedalLine(events: readonly PedalEvent[]): PedalEvent[] {
  const presses = events.filter((event) => event.kind === 'down').map((event) => event.tick)
  const byTick = new Map<Tick, Set<Pedal>>()
  const places = new Map<Tick, PedalPlace>()
  for (const { tick, kind, place } of events) {
    const at =
      kind === 'up'
        ? (presses
            .filter((press) => press >= tick && press - tick <= CHANGE_REACH)
            .sort((a, b) => a - b)[0] ?? tick)
        : tick
    byTick.set(at, (byTick.get(at) ?? new Set()).add(kind))
    if (place && !places.has(at)) places.set(at, place)
  }
  return [...byTick]
    .sort(([a], [b]) => a - b)
    .map(([tick, kinds]) => ({
      tick,
      ...(places.has(tick) ? { place: places.get(tick) } : {}),
      kind:
        kinds.has('change') || (kinds.has('up') && kinds.has('down'))
          ? 'change'
          : kinds.has('down')
            ? 'down'
            : 'up',
    }))
}
