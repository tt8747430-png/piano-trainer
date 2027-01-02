import {
  beatIsDotted,
  type Articulation,
  TICKS_PER_BEAT,
  type Meter,
  type Midi,
  partitionPoint,
  type PedalEvent,
  type Tick,
} from '@piano/music'
import { ticksOf, type Duration } from '@piano/music/notation'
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
  beatIsDotted(meter) ? COMPOUND_GRIDS : SIMPLE_GRIDS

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

const CHORD_GAP_MS = 40
const CHORD_SPREAD_MS = 160
const HALFWAY_NOISE = 1e-6

const ticksAt = (ms: number, tempo: number): number => (ms / 1000) * (tempo / 60) * TICKS_PER_BEAT

const onGrid = (ms: number, tempo: number, step: number): Tick =>
  Math.round(ticksAt(ms, tempo) / step + HALFWAY_NOISE) * step

interface Strike {
  readonly startTick: Tick
  readonly struck: number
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
    const next = byTime[partitionPoint(byTime, (other) => other.at <= note.at)]
    if (!next || next.midi === note.midi) return
    const quick =
      ticksAt(note.held, tempo) < step / 2 && ticksAt(next.at - note.at, tempo) < step / 2
    const alone = byTime[i - 1]?.at !== note.at && byTime[i + 1]?.at !== note.at
    if (quick && alone) leadsTo.set(note, next)
  })
  const mainOf = new Map<Played, Played>()
  for (const [grace, next] of [...leadsTo].reverse()) mainOf.set(grace, mainOf.get(next) ?? next)
  const before = new Map<Played, Midi[]>()
  for (const grace of leadsTo.keys()) {
    const main = mainOf.get(grace)
    if (!main) continue
    const graces = before.get(main) ?? []
    graces.push(grace.midi)
    before.set(main, graces)
  }
  return { leading: new Set(leadsTo.keys()), before }
}

const NO_GRACES: Graces = { leading: new Set(), before: new Map() }

function chordOnsets(played: readonly Played[]): ReadonlyMap<Played, number> {
  const chords: Played[][] = []
  for (const note of played.toSorted((a, b) => a.at - b.at)) {
    const chord = chords.at(-1)
    const first = chord?.[0]
    const before = chord?.at(-1)
    const together =
      first !== undefined &&
      before !== undefined &&
      note.at - before.at <= CHORD_GAP_MS &&
      note.at - first.at <= CHORD_SPREAD_MS &&
      !chord?.some((other) => other.midi === note.midi)
    if (together) chord?.push(note)
    else chords.push([note])
  }
  return new Map(
    chords.flatMap((chord) => {
      const middle = chord[Math.floor((chord.length - 1) / 2)]?.at ?? 0
      return chord.map((note) => [note, middle] as const)
    }),
  )
}

function placesOf(times: readonly Tick[], step: number, apart: boolean): ReadonlyMap<Tick, Tick> {
  const sorted = [...new Set(times)].toSorted((a, b) => a - b)
  const places = sorted.map((time) => Math.round(time / step + HALFWAY_NOISE) * step)
  if (apart) {
    for (let i = 1; i < sorted.length; i++) {
      const [first = 0, second = 0] = sorted.slice(i - 1, i + 1)
      const place = places[i] ?? 0
      if (places[i - 1] !== place || second - first < step / 2) continue
      const back = place >= step && (places[i - 2] ?? -Infinity) < place - step
      const on = (places[i + 1] ?? Infinity) > place + step
      if (back && (!on || first - (place - step) <= place + step - second)) {
        places[i - 1] = place - step
      } else if (on) places[i] = place + step
    }
  }
  return new Map(sorted.map((time, i) => [time, places[i] ?? 0]))
}

export function quantise(
  take: Take,
  grid: Duration,
  { fillGaps = true, graces = true, staccato = true, tenuto = true }: QuantiseChoice = {},
  everyNote = false,
): QuantisedNote[] {
  const step = ticksOf(grid, take.meter)
  const snap = (ms: number) => onGrid(ms, take.tempo, step)
  const struck = take.notes.filter(
    (note) =>
      everyNote ||
      (ticksAt(note.held, take.tempo) >= SHORTEST_HELD && note.velocity >= SOFTEST_STRIKE),
  )
  const { leading, before } = graces ? gracesOf(struck, take.tempo, step) : NO_GRACES
  const played = struck.filter((note) => !leading.has(note))
  const struckAt = chordOnsets(played)
  const timeOf = (note: Played) => ticksAt(struckAt.get(note) ?? note.at, take.tempo)
  const places = placesOf(played.map(timeOf), step, !everyNote)
  const onsetOf = (note: Played) => places.get(timeOf(note)) ?? 0
  const onsets = [...new Set(played.map(onsetOf))].sort((a, b) => a - b)
  const struckFirst = new Map<Tick, number>()
  for (const note of played) {
    const time = timeOf(note)
    const onset = onsetOf(note)
    struckFirst.set(onset, Math.min(struckFirst.get(onset) ?? time, time))
  }
  const strikes = new Map<Midi, Strike[]>()
  for (const note of played) {
    const startTick = onsetOf(note)
    const end = Math.max(snap(note.at + note.held), startTick + step)
    const key = strikes.get(note.midi) ?? []
    key.push({
      startTick,
      struck: timeOf(note),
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
    kept.forEach(({ startTick, struck: at, end, held, grace }, i) => {
      const next = kept[i + 1]?.startTick ?? Infinity
      const following = onsets[partitionPoint(onsets, (onset) => onset <= startTick)]
      const gap = following === undefined ? 0 : following - startTick
      const playedGap = following === undefined ? 0 : (struckFirst.get(following) ?? following) - at
      const closes = startTick + gap - end < TICKS_PER_BEAT
      const short = staccato && closes && gap > step && held < playedGap * STACCATO_SHARE
      const long = tenuto && playedGap > 0 && held > playedGap * TENUTO_SHARE
      const until = short
        ? startTick + gap
        : fillGaps && closes && following !== undefined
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

export const soundedPresses = <P extends { readonly down: number; readonly up: number }>(
  presses: readonly P[],
  notes: readonly { readonly on: number; readonly off: number }[],
): P[] => presses.filter(({ down, up }) => notes.some(({ on, off }) => on < up && off > down))

export function quantisePedal(take: Take, grid: Duration): PedalEvent[] {
  const step = ticksOf(grid, take.meter)
  const snap = (ms: number) => onGrid(ms, take.tempo, step)
  return soundedPresses(
    take.pedals.filter((press) => press.pedal === 'sustain'),
    take.notes.map(({ at, held }) => ({ on: at, off: at + held })),
  ).flatMap((press): PedalEvent[] => {
    const down = snap(press.down)
    const up = Math.max(snap(press.up), down + step)
    return [
      { tick: down, kind: 'down' },
      { tick: up, kind: 'up' },
    ]
  })
}
