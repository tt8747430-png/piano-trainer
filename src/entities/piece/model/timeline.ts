import { breakSystems, type BarsPerSystem } from '@piano/music/notation'
import {
  type MeterChange,
  alreadyAnnounced,
  opensOnPickup,
  TICKS_PER_BEAT,
  type Chord,
  type Key,
  type Meter,
  type Tick,
} from '@piano/music'
import type { Draft, DraftBar, DraftChord } from './draft'

export interface PlacedBar {
  readonly index: number
  readonly section: number
  readonly system: number
  readonly start: Tick
  readonly bar: DraftBar
}

export function barsOf(draft: Draft): PlacedBar[] {
  const placed: PlacedBar[] = []
  let start = 0
  draft.sections.forEach((section, s) =>
    section.systems.forEach((system, l) =>
      system.forEach((bar) => {
        placed.push({ index: placed.length, section: s, system: l, start, bar })
        start += bar.ticks
      }),
    ),
  )
  return placed
}

export const startsRun = (bar: PlacedBar, before: PlacedBar, perSystem: BarsPerSystem): boolean =>
  bar.section !== before.section ||
  (typeof perSystem === 'number' ? bar.bar.frameBreak === true : bar.system !== before.system)

export function startsOnPickup(draft: Draft): boolean {
  const placed = barsOf(draft)
  return opensOnPickup(
    placed.map(({ bar }) => ({ beats: bar.ticks / TICKS_PER_BEAT })),
    placed[0]?.bar.meterChange?.meter ?? draft.meter,
  )
}

export function systemStarts(draft: Draft, perSystem: BarsPerSystem = 'fit'): number[] {
  const placed = barsOf(draft)
  const starts = placed.flatMap((bar, at) => {
    const before = placed[at - 1]
    return !before || startsRun(bar, before, perSystem) ? [at] : []
  })
  const pickup = startsOnPickup(draft)
  const lines = starts.flatMap((from, at) => {
    if (typeof perSystem !== 'number') return [from]
    let start = from
    const widths = placed.slice(from, starts[at + 1]).map(() => 0)
    return breakSystems(widths, { room: Infinity, perSystem }, { pickup: pickup && at === 0 }).map(
      (size) => (start += size) - size,
    )
  })
  return lines.slice(1)
}

export const startsIn = (tick: Tick, { start, bar }: PlacedBar): boolean =>
  tick >= start && tick < start + bar.ticks

export const totalTicks = (draft: Draft): Tick =>
  draft.sections.reduce(
    (sum, section) => sum + section.systems.flat().reduce((ticks, bar) => ticks + bar.ticks, 0),
    0,
  )

export function barAt(draft: Draft, tick: Tick): PlacedBar {
  const bars = barsOf(draft)
  const found = bars.findLast((placed) => placed.start <= tick) ?? bars[0]
  if (!found) throw new RangeError('A draft always has a bar')
  return found
}

export function chordAt(draft: Draft, tick: Tick): Chord | undefined {
  const { start, bar } = barAt(draft, tick)
  return bar.chords.findLast((placed) => placed.at <= tick - start)?.chord
}

export function chordPlacedAt(draft: Draft, tick: Tick): DraftChord | undefined {
  const { start, bar } = barAt(draft, tick)
  return bar.chords.find((placed) => placed.at === tick - start)
}

export const chordWrittenAt = (draft: Draft, tick: Tick): Chord | undefined =>
  chordPlacedAt(draft, tick)?.chord

export function chordsAt(bar: DraftBar): (DraftChord & { readonly ticks: Tick })[] {
  return bar.chords.map((chord, i) => ({
    ...chord,
    ticks: (bar.chords[i + 1]?.at ?? bar.ticks) - chord.at,
  }))
}

export const meterChangeAt = (draft: Draft, index: number): MeterChange | undefined =>
  barsOf(draft)
    .slice(0, index + 1)
    .findLast(({ bar }) => bar.meterChange)?.bar.meterChange

export interface BarForce {
  readonly key: Key
  readonly meter: Meter
  readonly grouping?: readonly number[]
  readonly timeAnnounced?: true
}

export function forcesOf(draft: Draft): BarForce[] {
  let now: BarForce = {
    key: draft.key,
    meter: draft.meter,
    ...(draft.grouping ? { grouping: draft.grouping } : {}),
  }
  const bars = barsOf(draft)
  const announced = alreadyAnnounced(bars.map(({ bar }) => bar.meterChange))
  return bars.map(({ bar }, at) => {
    const { meterChange, keyChange } = bar
    if (meterChange)
      now = {
        key: now.key,
        meter: meterChange.meter,
        ...(meterChange.grouping ? { grouping: meterChange.grouping } : {}),
      }
    if (keyChange) now = { ...now, key: keyChange }
    return announced[at] ? { ...now, timeAnnounced: true } : now
  })
}

export function barsInTime(draft: Draft) {
  const forces = forcesOf(draft)
  return barsOf(draft).map(({ bar, index }) => ({
    beats: bar.ticks / TICKS_PER_BEAT,
    meter: forces[index]?.meter,
    grouping: forces[index]?.grouping,
    barline: bar.barline,
    repeatStart: bar.repeatStart,
  }))
}

export const barKey = (draft: Draft, index: number): Key => forcesOf(draft)[index]?.key ?? draft.key

export const barMeter = (draft: Draft, index: number): Meter =>
  forcesOf(draft)[index]?.meter ?? draft.meter

export const keyAt = (draft: Draft, tick: Tick): Key => barKey(draft, barAt(draft, tick).index)

export const meterAt = (draft: Draft, tick: Tick): Meter =>
  barMeter(draft, barAt(draft, tick).index)
