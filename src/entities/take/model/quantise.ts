import { isCompound, TICKS_PER_BEAT, type Meter, type Midi, type Tick } from '@/shared/lib/music'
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
}

const ticksAt = (ms: number, tempo: number): number => (ms / 1000) * (tempo / 60) * TICKS_PER_BEAT

interface Strike {
  readonly startTick: Tick
  readonly end: Tick
}

export function quantise(take: Take, grid: Duration): QuantisedNote[] {
  const step = ticksOf(grid, take.meter)
  const snap = (ms: number) => Math.round(ticksAt(ms, take.tempo) / step) * step
  const strikes = new Map<Midi, Strike[]>()
  for (const note of take.notes) {
    const startTick = snap(note.at)
    const end = Math.max(snap(note.at + note.held), startTick + step)
    const key = strikes.get(note.midi) ?? []
    key.push({ startTick, end })
    strikes.set(note.midi, key)
  }
  const notes: QuantisedNote[] = []
  for (const [midi, struck] of strikes) {
    const kept = struck
      .toSorted((a, b) => a.startTick - b.startTick)
      .filter((strike, i, sorted) => strike.startTick !== sorted[i - 1]?.startTick)
    kept.forEach(({ startTick, end }, i) => {
      const next = kept[i + 1]?.startTick ?? end
      notes.push({ midi, startTick, durationTicks: Math.min(end, next) - startTick })
    })
  }
  return notes.sort((a, b) => a.startTick - b.startTick || a.midi - b.midi)
}
