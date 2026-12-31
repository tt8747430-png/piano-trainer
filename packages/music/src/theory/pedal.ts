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

export const SIDE_PEDALS = ['sostenuto', 'una-corda'] as const
export type SidePedal = (typeof SIDE_PEDALS)[number]
export const SIDE_PEDAL_CODES = {
  sostenuto: { down: 'sost', up: 's*' },
  'una-corda': { down: 'unacorda', up: 'u*' },
} as const satisfies Record<SidePedal, Readonly<Record<'down' | 'up', string>>>

export interface PedalEvent {
  readonly tick: Tick
  readonly pedal?: SidePedal
  readonly kind: Pedal
  readonly offset?: Offset
  readonly level?: PedalLevel
}

const CHANGE_REACH = TICKS_PER_BEAT / 8

export const ofPedal = (events: readonly PedalEvent[], pedal: SidePedal | undefined) =>
  events.filter((event) => event.pedal === pedal)

export const pedalsHeldAt = (events: readonly PedalEvent[], at: Tick): PedalEvent[] =>
  [undefined, ...SIDE_PEDALS].flatMap((pedal) => {
    const last = ofPedal(events, pedal).findLast(({ tick }) => tick < at)
    return last && last.kind !== 'up' ? [last] : []
  })

export const eachPedal = (
  events: readonly PedalEvent[],
  change: (own: readonly PedalEvent[]) => readonly PedalEvent[],
): PedalEvent[] =>
  [undefined, ...SIDE_PEDALS]
    .flatMap((pedal) => {
      const own = ofPedal(events, pedal)
      return own.length > 0 ? change(own) : []
    })
    .toSorted((a, b) => a.tick - b.tick)

export const pedalLine = (events: readonly PedalEvent[]): PedalEvent[] =>
  eachPedal(events, onePedalLine)

function onePedalLine(events: readonly PedalEvent[]): PedalEvent[] {
  const pedal = events[0]?.pedal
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
        ...(pedal ? { pedal } : {}),
        ...(offsets.has(tick) ? { offset: offsets.get(tick) } : {}),
        kind,
        ...(level === undefined ? {} : { level }),
      }
    })
    .filter((event) => event.pedal !== 'una-corda' || event.kind !== 'change')
}
