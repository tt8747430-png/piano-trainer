import {
  eachPedal,
  ofPedal,
  pedalLine,
  SIDE_PEDALS,
  type PedalEvent,
  type Tick,
} from '@piano/music'
import type { TickSpan } from './state'

const sideOf = ({ pedal }: PedalEvent): Pick<PedalEvent, 'pedal'> => (pedal ? { pedal } : {})

export const pedalIn = (events: readonly PedalEvent[], start: Tick, end: Tick): PedalEvent[] =>
  eachPedal(events, (own) => onePedalIn(own, start, end))

function onePedalIn(pedal: readonly PedalEvent[], start: Tick, end: Tick): PedalEvent[] {
  const inside = pedal.filter(({ tick }) => tick >= start && tick < end)
  const pressed = inside.slice(inside.findIndex(({ kind }) => kind !== 'up'))
  const last = pressed.at(-1)
  if (!last || pressed[0]?.kind === 'up') return []
  const lift: PedalEvent[] = last.kind === 'up' ? [] : [{ ...sideOf(last), tick: end, kind: 'up' }]
  return [...pressed, ...lift].map((event) => ({ ...event, tick: event.tick - start }))
}

export const pedalOutside = (
  events: readonly PedalEvent[],
  start: Tick,
  end: Tick,
): readonly PedalEvent[] => eachPedal(events, (own) => onePedalOutside(own, start, end))

function onePedalOutside(
  pedal: readonly PedalEvent[],
  start: Tick,
  end: Tick,
): readonly PedalEvent[] {
  const inside = pedal.filter(({ tick }) => tick >= start && tick <= end)
  const whole = inside[0]?.kind === 'down' && inside.at(-1)?.kind === 'up'
  return whole ? pedal.filter((event) => !inside.includes(event)) : pedal
}

export const pedalTakenOut = (
  events: readonly PedalEvent[],
  { from, to }: TickSpan,
  inserted: Tick = 0,
): PedalEvent[] => eachPedal(events, (own) => onePedalTakenOut(own, from, to, from + inserted - to))

function onePedalTakenOut(
  pedal: readonly PedalEvent[],
  from: Tick,
  to: Tick,
  shift: Tick,
): PedalEvent[] {
  const stays = ({ tick, kind }: PedalEvent) =>
    tick < from || (from === to && tick === from && kind === 'up')
  const before = pedal.filter(stays)
  const taken = pedal.filter(({ tick }) => tick >= from && tick < to)
  const after = pedal
    .filter((event) => event.tick >= to && !stays(event))
    .map((event) => ({ ...event, tick: event.tick + shift }))
  if (taken.length === 0) return [...before, ...after]
  const meeting = [...taken, ...after.filter(({ tick }) => tick === from)]
  const last = meeting.at(-1)
  const wasHeld = (before.at(-1)?.kind ?? 'up') !== 'up'
  const staysHeld = last !== undefined && last.kind !== 'up'
  const met: PedalEvent[] =
    !last || (!wasHeld && !staysHeld)
      ? []
      : [
          {
            ...last,
            tick: from,
            kind: !wasHeld ? 'down' : last.kind === 'down' ? 'change' : last.kind,
          },
        ]
  return [...before, ...met, ...after.filter(({ tick }) => tick !== from)]
}

export function pedalPasted(
  events: readonly PedalEvent[],
  pasted: readonly PedalEvent[],
  at: Tick,
  end: Tick,
): PedalEvent[] {
  const lines = [undefined, ...SIDE_PEDALS].flatMap((pedal) =>
    onePedalPasted(ofPedal(events, pedal), ofPedal(pasted, pedal), at, end),
  )
  return pedalLine(lines)
}

function onePedalPasted(
  events: readonly PedalEvent[],
  pasted: readonly PedalEvent[],
  at: Tick,
  end: Tick,
): PedalEvent[] {
  const before = events.filter(({ tick }) => tick < at)
  const after = events.filter(({ tick }) => tick >= end)
  const last = before.at(-1)
  const held = last !== undefined && last.kind !== 'up'
  if (held && last.pedal) return [...events]
  const lifted = events.some(({ tick, kind }) => tick >= at && tick < end && kind === 'up')
  const pressed = lifted ? after : after.slice(held && after[0]?.kind === 'up' ? 1 : 0)
  return [
    ...before,
    ...(held ? [{ ...sideOf(last), tick: at, kind: 'up' as const }] : []),
    ...pasted.map((event) => ({ ...event, tick: event.tick + at })),
    ...pressed,
  ]
}
