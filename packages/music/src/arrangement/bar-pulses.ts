import {
  barTicks,
  countTicks,
  groupTicks,
  meterBeats,
  meterParts,
  beatsPerBar,
  TICKS_PER_BEAT,
  type Meter,
  type Tick,
} from '@piano/music'
import type { EventFigure, FigureEvent } from './types'

interface Pulse {
  readonly start: Tick
  readonly ticks: Tick
  readonly dotted: boolean
}

export interface PulseGroup {
  readonly start: Tick
  readonly length: Tick
  readonly pulses: readonly Pulse[]
}

export interface BarPulses {
  readonly ticks: Tick
  readonly compound: boolean
  readonly groups: readonly PulseGroup[]
}

const PULSES_IN_A_FIGURE = 4
const THIRD = TICKS_PER_BEAT / 3
const HALF = TICKS_PER_BEAT / 2

function inTwosAndThrees(counts: number): number[] {
  if (counts <= 3) return [counts]
  const first = counts % 2 === 0 && counts % 3 !== 0 ? 2 : 3
  return [first, ...inTwosAndThrees(counts - first)]
}

function countsOfPulses(meter: Meter, grouping: readonly number[] | undefined): number[] {
  const beats = meterBeats(meter, grouping).map((ticks) => Math.round(ticks / countTicks(meter)))
  return beats.length === 1 && beats[0] === 3 ? [1, 1, 1] : beats.flatMap(inTwosAndThrees)
}

function pulsesOf(meter: Meter, grouping: readonly number[] | undefined): Pulse[] {
  const lengths =
    meterParts(meter).unit < 8
      ? Array.from({ length: beatsPerBar(meter) }, () => ({ ticks: TICKS_PER_BEAT, dotted: false }))
      : countsOfPulses(meter, grouping).map((counts) => ({
          ticks: counts * countTicks(meter),
          dotted: counts === 3,
        }))
  let start = 0
  return lengths.map((length) => {
    const pulse = { ...length, start }
    start += length.ticks
    return pulse
  })
}

const inFigures = (pulses: readonly Pulse[]): (readonly Pulse[])[] =>
  Array.from({ length: Math.ceil(pulses.length / PULSES_IN_A_FIGURE) }, (_, i) =>
    pulses.slice(i * PULSES_IN_A_FIGURE, (i + 1) * PULSES_IN_A_FIGURE),
  )

export function barPulses(meter: Meter, grouping: readonly number[] | undefined): BarPulses {
  const pulses = pulsesOf(meter, grouping)
  let from = 0
  const groups = groupTicks(meter, grouping).flatMap((length) => {
    const start = from
    from += length
    return inFigures(pulses.filter((each) => each.start >= start && each.start < from))
  })
  return {
    ticks: barTicks(meter),
    compound: pulses.every((pulse) => pulse.dotted),
    groups: groups.map((own) => ({
      start: own[0]?.start ?? 0,
      length: own.reduce((sum, { ticks }) => sum + ticks, 0),
      pulses: own,
    })),
  }
}

export const groupAt = ({ groups, ticks }: BarPulses, tick: Tick): PulseGroup =>
  groups.findLast(({ start }) => start <= tick) ?? { start: 0, length: ticks, pulses: [] }

const pulsesFrom = ({ start, pulses }: PulseGroup, tick: Tick): readonly Pulse[] =>
  pulses.filter((pulse) => pulse.start + pulse.ticks > start + tick)

const longAndShort = (into: Tick): Tick =>
  into % THIRD === 0 ? into : into <= HALF ? (into * 4) / 3 : 2 * THIRD + ((into - HALF) * 2) / 3

function onPulses(
  events: readonly FigureEvent[],
  pulses: readonly Pulse[],
  inThirds: boolean,
): FigureEvent[] {
  const first = pulses[0]?.start ?? 0
  const last = pulses.at(-1)
  const end = last ? last.start + last.ticks - first : 0
  const placed = (tick: Tick): Tick => {
    const pulse = pulses[Math.floor(tick / TICKS_PER_BEAT)]
    if (!pulse) return end + tick - pulses.length * TICKS_PER_BEAT
    const into = tick % TICKS_PER_BEAT
    const split = pulse.dotted && !inThirds ? longAndShort(into) : into
    return pulse.start - first + Math.round((split * pulse.ticks) / TICKS_PER_BEAT)
  }
  return events.map((event) => {
    const start = placed(event.start)
    return { ...event, start, duration: placed(event.start + event.duration) - start }
  })
}

export interface FigurePlace {
  readonly group: PulseGroup
  readonly begins: Tick
  readonly compound: boolean
}

export function eventsIn(
  figure: EventFigure,
  major: boolean,
  { group, begins, compound }: FigurePlace,
): FigureEvent[] {
  const beats = group.pulses.length
  const inThirds = compound
    ? ((beats === 2 ? figure.inSix : undefined) ??
      (major ? figure.inCompoundOnMajor : undefined) ??
      figure.inCompound)
    : undefined
  const events =
    inThirds ??
    (beats === 3 ? figure.inThree : undefined) ??
    (major ? figure.onMajor : undefined) ??
    figure.events
  return onPulses(events, pulsesFrom(group, begins), inThirds !== undefined)
}
