import type { Pedal } from './marks'
import type { Offset } from './offset'
import { TICKS_PER_BEAT, type Tick } from './time'

export const PEDAL_LEVELS = [0.25, 0.5, 0.75] as const
export type PedalLevel = (typeof PEDAL_LEVELS)[number]

export const PEDAL_LEVEL_CODES: Readonly<Record<string, PedalLevel | 'full'>> = {
  '1/4': 0.25,
  '1/2': 0.5,
  '3/4': 0.75,
  '1': 'full',
}

export const pedalLevelCode = (level: PedalLevel): string =>
  Object.entries(PEDAL_LEVEL_CODES).find(([, each]) => each === level)?.[0] ?? ''

export interface PedalEvent {
  readonly tick: Tick
  readonly kind: Pedal
  readonly offset?: Offset
  readonly level?: PedalLevel
}

const CHANGE_REACH = TICKS_PER_BEAT / 8

export function pedalLine(events: readonly PedalEvent[]): PedalEvent[] {
  const presses = events.filter((event) => event.kind === 'down').map((event) => event.tick)
  const byTick = new Map<Tick, Set<Pedal>>()
  const offsets = new Map<Tick, Offset>()
  const levels = new Map<Tick, PedalLevel>()
  for (const { tick, kind, offset, level } of events) {
    const at =
      kind === 'up'
        ? (presses
            .filter((press) => press >= tick && press - tick <= CHANGE_REACH)
            .sort((a, b) => a - b)[0] ?? tick)
        : tick
    byTick.set(at, (byTick.get(at) ?? new Set()).add(kind))
    if (offset && !offsets.has(at)) offsets.set(at, offset)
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
        ...(offsets.has(tick) ? { offset: offsets.get(tick) } : {}),
        kind,
        ...(level === undefined ? {} : { level }),
      }
    })
}
