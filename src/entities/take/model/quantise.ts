import {
  isCompound,
  TICKS_PER_BEAT,
  type Meter,
  type Midi,
  type PedalEvent,
  type Tick,
} from '@/shared/lib/music'
import { ticksOf, type Duration } from '@/shared/lib/notation'
import type { Take } from './types'

type Grids = readonly [Duration, ...Duration[]]

const SIMPLE_GRIDS: Grids = [
  { value: 4, dots: 0 },
  { value: 8, dots: 0 },
  { value: 16, dots: 0 },
  { value: 8, dots: 0, tuplet: { num: 3, numbase: 2 } },
]
const COMPOUND_GRIDS: Grids = [
  { value: 4, dots: 1 },
  { value: 8, dots: 0 },
  { value: 16, dots: 0 },
]

export const takeGrids = (meter: Meter): Grids =>
  isCompound(meter) ? COMPOUND_GRIDS : SIMPLE_GRIDS

export interface QuantisedNote {
  readonly midi: Midi
  readonly startTick: Tick
  readonly durationTicks: Tick
  readonly staccato?: true
}

const SHORTEST_HELD = (TICKS_PER_BEAT * 10) / 256
const SOFTEST_STRIKE = 8
const STACCATO_SHARE = 0.35

const ticksAt = (ms: number, tempo: number): number => (ms / 1000) * (tempo / 60) * TICKS_PER_BEAT

interface Strike {
  readonly startTick: Tick
  readonly end: Tick
  readonly held: number
}

export function quantise(take: Take, grid: Duration, fillGaps = true): QuantisedNote[] {
  const step = ticksOf(grid, take.meter)
  const snap = (ms: number) => Math.round(ticksAt(ms, take.tempo) / step) * step
  const played = take.notes.filter(
    (note) => ticksAt(note.held, take.tempo) >= SHORTEST_HELD && note.velocity >= SOFTEST_STRIKE,
  )
  const onsets = [...new Set(played.map((note) => snap(note.at)))].sort((a, b) => a - b)
  const strikes = new Map<Midi, Strike[]>()
  for (const note of played) {
    const startTick = snap(note.at)
    const end = Math.max(snap(note.at + note.held), startTick + step)
    const key = strikes.get(note.midi) ?? []
    key.push({ startTick, end, held: ticksAt(note.held, take.tempo) })
    strikes.set(note.midi, key)
  }
  const notes: QuantisedNote[] = []
  for (const [midi, struck] of strikes) {
    const kept = struck
      .toSorted((a, b) => a.startTick - b.startTick)
      .filter((strike, i, sorted) => strike.startTick !== sorted[i - 1]?.startTick)
    kept.forEach(({ startTick, end, held }, i) => {
      const next = kept[i + 1]?.startTick ?? Infinity
      const following = onsets.find((onset) => onset > startTick)
      const gap = following === undefined ? 0 : following - startTick
      const short = gap > step && held < gap * STACCATO_SHARE
      const until = short
        ? startTick + gap
        : fillGaps && following !== undefined
          ? Math.max(end, following)
          : end
      notes.push({
        midi,
        startTick,
        durationTicks: Math.min(until, next) - startTick,
        ...(short ? { staccato: true } : {}),
      })
    })
  }
  return notes.sort((a, b) => a.startTick - b.startTick || a.midi - b.midi)
}

export function quantisePedal(take: Take, grid: Duration): PedalEvent[] {
  const step = ticksOf(grid, take.meter)
  const snap = (ms: number) => Math.round(ticksAt(ms, take.tempo) / step) * step
  return take.pedals
    .filter((press) => press.pedal === 'sustain')
    .flatMap((press): PedalEvent[] => {
      const down = snap(press.down)
      const up = Math.max(snap(press.up), down + step)
      return [
        { tick: down, kind: 'down' },
        { tick: up, kind: 'up' },
      ]
    })
}
