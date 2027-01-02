import {
  additiveMeter,
  beatIsDotted,
  evenMeter,
  beatsBefore,
  beatsPerBar,
  beatsToTicks,
  feltBeats,
  isSplitBar,
  meterBeats,
  meterGroups,
  meterOf,
  TICKS_PER_BEAT,
  timeSignature,
  type CountedBar,
  type Meter,
  type Tick,
  type TimeSignature,
} from '@piano/music'

export interface Beat {
  readonly index: number
  readonly start: Tick
  readonly end: Tick
}

export interface BarBeats {
  readonly ticks: Tick
  readonly beats: readonly Beat[]
  readonly pulses: readonly Beat[]
  readonly groups: readonly Beat[]
}

interface BarInTime {
  readonly time: TimeSignature
  readonly ticks: Tick
  readonly from?: Tick
}

export interface PlacedBar extends BarInTime {
  readonly startTick: Tick
}

const evenOf = (meter: Meter | undefined) => meter && evenMeter(meter)

export const meterOfTime = (time: TimeSignature): Meter | undefined =>
  time.printsCount
    ? evenOf(meterOf(time.count, time.unit))
    : ((time.parts && additiveMeter(time.parts, time.unit)) ?? meterOf(time.count, time.unit))

export const lengthOf = ({ start, end }: Beat): Tick => end - start

export const evenBeats = (beats: readonly Beat[]): boolean =>
  beats.every((each) => lengthOf(each) === (beats[0] ? lengthOf(beats[0]) : 0))

function laid(lengths: readonly Tick[], ticks: Tick): Beat[] {
  const beats: Beat[] = []
  for (let start = 0; start < ticks; start = beats.at(-1)?.end ?? ticks) {
    const index = beats.length
    beats.push({ index, start, end: start + (lengths[index % lengths.length] ?? TICKS_PER_BEAT) })
  }
  return beats
}

const pulsesIn = (beat: Tick): Tick[] =>
  beat % TICKS_PER_BEAT === 0
    ? Array.from({ length: beat / TICKS_PER_BEAT }, () => TICKS_PER_BEAT)
    : [beat]

function groupLengths(meter: Meter, time: TimeSignature): Tick[] {
  const beats = meterBeats(meter, time.grouping)
  const sizes = time.unit <= 4 ? meterGroups(meter, time.grouping) : [beats.length]
  let at = 0
  return sizes.map((size) => {
    const group = beats.slice(at, at + size)
    at += size
    return group.reduce((sum, each) => sum + each, 0)
  })
}

export function beatsOf({ time, ticks: held, from = 0 }: BarInTime, meter: Meter): BarBeats {
  const ticks = from + held
  const own = meterOfTime(time)
  const counted = own && beatIsDotted(own) === beatIsDotted(meter) ? own : undefined
  const lengths = !counted
    ? [TICKS_PER_BEAT]
    : counted === meter && !(time.grouping && time.unit <= 4)
      ? feltBeats(counted, time.grouping)
      : meterBeats(counted, time.grouping)
  return {
    ticks,
    beats: laid(lengths, ticks),
    pulses: laid(lengths.flatMap(pulsesIn), ticks),
    groups: laid(counted ? groupLengths(counted, time) : [ticks], ticks),
  }
}

interface GroupedBar extends CountedBar {
  readonly grouping?: readonly number[] | undefined
}

export interface WrittenBar extends BarInTime {
  readonly meter: Meter
  readonly from: Tick
  readonly irregular: boolean
  readonly beats: BarBeats
}

export function writtenBar(
  bars: readonly GroupedBar[],
  index: number,
  songMeter: Meter,
  continued = false,
): WrittenBar {
  const { beats: held = 0, meter = songMeter, grouping, split, barline } = bars[index] ?? {}
  const closes = barline === 'repeat' || beatsBefore(bars, 1, songMeter) > 0
  const opens = !continued || index > 0 || (split === true && !closes)
  const before = opens ? beatsBefore(bars, index, songMeter) : 0
  const full = beatsPerBar(meter)
  const whole = before > 0 || isSplitBar(bars, index, songMeter)
  const bar = {
    time: timeSignature(whole ? full : held, meter, grouping),
    ticks: beatsToTicks(held),
    from: beatsToTicks(before),
  }
  return { ...bar, meter, irregular: !whole && held !== full, beats: beatsOf(bar, meter) }
}

export const beatAt = (beats: readonly Beat[], tick: Tick): Beat | undefined =>
  beats.find(({ start, end }) => start <= tick && tick < end)

export const barStartOf = ({ startTick, from = 0 }: PlacedBar): Tick => startTick - from

export interface BeatMark {
  readonly measure: number
  readonly tick: Tick
  readonly end: Tick
}

interface TickRange {
  readonly from: Tick
  readonly to: Tick
}

export function beatGrid(measures: readonly PlacedBar[], meter: Meter): BeatMark[] {
  return measures.flatMap((bar, measure) => {
    const barStart = barStartOf(bar)
    const barEnd = bar.startTick + bar.ticks
    return beatsOf(bar, meter)
      .pulses.filter(({ end }) => barStart + end > bar.startTick)
      .map(({ start, end }) => ({
        measure,
        tick: Math.max(bar.startTick, barStart + start),
        end: Math.min(barEnd, barStart + end),
      }))
  })
}

export function snapRange(range: TickRange, grid: readonly BeatMark[]): TickRange {
  const at = (tick: Tick) => grid.find((beat) => beat.tick <= tick && tick < beat.end)
  const from = at(range.from)?.tick ?? range.from
  const to = at(Math.max(range.from, range.to - 1))?.end ?? range.to
  return { from, to }
}
