import { eachPedal, partitionPoint, type PedalEvent, type Tick } from '@piano/music'
import type { BarsHeld } from './extra-staves'
import { savedPedalLine, writePedalLine } from './pedal-line'

export interface Slotted {
  readonly ticks: readonly Tick[]
  readonly sections: readonly number[]
}

export interface BarMove {
  readonly to: (bar: number) => number | undefined
  readonly held: BarsHeld
  readonly tickTo: (tick: Tick) => Tick | undefined
  readonly sectionTo: (section: number) => number | undefined
}

const startsOf = (ticks: readonly Tick[]): Tick[] => {
  const starts: Tick[] = []
  ticks.reduce((at, each) => {
    starts.push(at)
    return at + each
  }, 0)
  return starts
}

function lengthsBefore(
  count: number,
  to: (bar: number) => number | undefined,
  after: readonly Tick[],
): Tick[] {
  const lengths: Tick[] = []
  for (let bar = 0; bar < count; bar += 1)
    lengths.push(after[to(bar) ?? -1] ?? lengths.at(-1) ?? after[0] ?? 0)
  return lengths
}

export function barMove(
  from: readonly (number | undefined)[],
  sections: readonly number[],
  after: Slotted,
): BarMove {
  const places = new Map(from.map((bar, at) => [bar, at]))
  const to = (bar: number) => places.get(bar)
  const lengths = lengthsBefore(sections.length, to, after.ticks)
  const [starts, startsNow] = [startsOf(lengths), startsOf(after.ticks)]
  return {
    to,
    held: from.map((bar) => (bar === undefined ? [] : [bar])),
    tickTo: (tick) => {
      if (after.ticks.length === 0) return tick
      const bar = Math.max(0, partitionPoint(starts, (start) => start <= tick) - 1)
      const start = startsNow[to(bar) ?? -1]
      return start === undefined ? undefined : start + tick - (starts[bar] ?? 0)
    },
    sectionTo: (section) => {
      const bar = sections.findIndex((each, at) => each === section && to(at) !== undefined)
      return bar < 0 ? undefined : after.sections[to(bar) ?? -1]
    },
  }
}

function pressedInTurn(events: readonly PedalEvent[]): PedalEvent[] {
  const kept: PedalEvent[] = []
  for (const event of events) {
    const isHeld = (kept.at(-1)?.kind ?? 'up') !== 'up'
    if (isHeld) kept.push(event.kind === 'down' ? { ...event, kind: 'change' } : event)
    else if (event.kind !== 'up') kept.push({ ...event, kind: 'down' })
  }
  return kept
}

export function pedalMoved(pedal: unknown, { tickTo }: BarMove): unknown {
  const events = typeof pedal === 'string' ? savedPedalLine(pedal) : null
  if (!events) return pedal
  const moved = events.flatMap((event): PedalEvent[] => {
    const isLifted = event.kind === 'up' && event.tick > 0
    const to = tickTo(isLifted ? event.tick - 1 : event.tick)
    return to === undefined ? [] : [{ ...event, tick: isLifted ? to + 1 : to }]
  })
  return writePedalLine(eachPedal(moved, pressedInTurn)) || undefined
}
