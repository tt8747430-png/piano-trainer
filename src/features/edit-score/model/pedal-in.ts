import type { PedalEvent, Tick } from '@piano/music'

export function pedalIn(pedal: readonly PedalEvent[], start: Tick, end: Tick): PedalEvent[] {
  const inside = pedal.filter(({ tick }) => tick >= start && tick < end)
  const pressed = inside.slice(inside.findIndex(({ kind }) => kind !== 'up'))
  const last = pressed.at(-1)
  if (!last || pressed[0]?.kind === 'up') return []
  const lift: PedalEvent[] = last.kind === 'up' ? [] : [{ tick: end, kind: 'up' }]
  return [...pressed, ...lift].map((event) => ({ ...event, tick: event.tick - start }))
}

export function pedalOutside(
  pedal: readonly PedalEvent[],
  start: Tick,
  end: Tick,
): readonly PedalEvent[] {
  const inside = pedal.filter(({ tick }) => tick >= start && tick <= end)
  const whole = inside[0]?.kind === 'down' && inside.at(-1)?.kind === 'up'
  return whole ? pedal.filter((event) => !inside.includes(event)) : pedal
}
