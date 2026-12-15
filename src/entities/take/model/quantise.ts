import {
  isCompound,
  type Articulation,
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
  readonly articulation?: Extract<Articulation, 'staccato' | 'tenuto'>
  readonly grace?: readonly Midi[]
}

export interface QuantiseChoice {
  readonly fillGaps?: boolean
  readonly graces?: boolean
  readonly staccato?: boolean
  readonly tenuto?: boolean
}

const SHORTEST_HELD = (TICKS_PER_BEAT * 10) / 256
const SOFTEST_STRIKE = 8
const STACCATO_SHARE = 0.35
const TENUTO_SHARE = 1.1

const ticksAt = (ms: number, tempo: number): number => (ms / 1000) * (tempo / 60) * TICKS_PER_BEAT

interface Strike {
  readonly startTick: Tick
  readonly end: Tick
  readonly held: number
  readonly grace: readonly Midi[]
}

type Played = Take['notes'][number]

interface Graces {
  readonly leading: ReadonlySet<Played>
  readonly before: ReadonlyMap<Played, readonly Midi[]>
}

function gracesOf(played: readonly Played[], tempo: number, step: number): Graces {
  const byTime = played.toSorted((a, b) => a.at - b.at)
  const leadsTo = new Map<Played, Played>()
  byTime.forEach((note, i) => {
    const next = byTime.slice(i + 1).find((other) => other.at > note.at)
    if (!next || next.midi === note.midi) return
    const quick =
      ticksAt(note.held, tempo) < step / 2 && ticksAt(next.at - note.at, tempo) < step / 2
    const alone = byTime.every((other) => other === note || other.at !== note.at)
    if (quick && alone) leadsTo.set(note, next)
  })
  const before = new Map<Played, Midi[]>()
  for (const [grace, next] of leadsTo) {
    let main = next
    while (leadsTo.has(main)) main = leadsTo.get(main) ?? main
    before.set(main, [...(before.get(main) ?? []), grace.midi])
  }
  return { leading: new Set(leadsTo.keys()), before }
}

const NO_GRACES: Graces = { leading: new Set(), before: new Map() }

export function quantise(
  take: Take,
  grid: Duration,
  { fillGaps = true, graces = true, staccato = true, tenuto = true }: QuantiseChoice = {},
  everyNote = false,
): QuantisedNote[] {
  const step = ticksOf(grid, take.meter)
  const snap = (ms: number) => Math.round(ticksAt(ms, take.tempo) / step) * step
  const struck = take.notes.filter(
    (note) =>
      everyNote ||
      (ticksAt(note.held, take.tempo) >= SHORTEST_HELD && note.velocity >= SOFTEST_STRIKE),
  )
  const { leading, before } = graces ? gracesOf(struck, take.tempo, step) : NO_GRACES
  const played = struck.filter((note) => !leading.has(note))
  const onsets = [...new Set(played.map((note) => snap(note.at)))].sort((a, b) => a - b)
  const strikes = new Map<Midi, Strike[]>()
  for (const note of played) {
    const startTick = snap(note.at)
    const end = Math.max(snap(note.at + note.held), startTick + step)
    const key = strikes.get(note.midi) ?? []
    key.push({
      startTick,
      end,
      held: ticksAt(note.held, take.tempo),
      grace: before.get(note) ?? [],
    })
    strikes.set(note.midi, key)
  }
  const notes: QuantisedNote[] = []
  for (const [midi, onKey] of strikes) {
    const kept = onKey
      .toSorted((a, b) => a.startTick - b.startTick)
      .filter((strike, i, sorted) => strike.startTick !== sorted[i - 1]?.startTick)
    kept.forEach(({ startTick, end, held, grace }, i) => {
      const next = kept[i + 1]?.startTick ?? Infinity
      const following = onsets.find((onset) => onset > startTick)
      const gap = following === undefined ? 0 : following - startTick
      const short = staccato && gap > step && held < gap * STACCATO_SHARE
      const long = tenuto && gap > 0 && held > gap * TENUTO_SHARE
      const until = short
        ? startTick + gap
        : fillGaps && following !== undefined
          ? Math.max(end, following)
          : end
      notes.push({
        midi,
        startTick,
        durationTicks: Math.min(until, next) - startTick,
        ...(short ? { articulation: 'staccato' } : long ? { articulation: 'tenuto' } : {}),
        ...(grace.length > 0 ? { grace } : {}),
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
