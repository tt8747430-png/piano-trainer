import {
  barTicks,
  beatsBefore,
  beatStarts,
  partitionPoint,
  TICKS_PER_BEAT,
  type Meter,
  type Tick,
} from '@piano/music'

export interface GridBar {
  readonly startTick: Tick
  readonly beats: number
  readonly meter?: Meter | undefined
  readonly grouping?: readonly number[] | undefined
}

export interface BarsInMeter {
  readonly bars: readonly GridBar[]
  readonly meter: Meter
}

interface GridBeat {
  readonly tick: Tick
  readonly accent: boolean
}

export function checkedTempo(tempo: number): number {
  if (!(tempo > 0)) throw new RangeError(`A tempo is beats per minute above 0, not ${tempo}`)
  return tempo
}

export const secondsFor = (ticks: Tick, tempo: number): number =>
  (ticks * 60) / (checkedTempo(tempo) * TICKS_PER_BEAT)

function beatsIn(meter: Meter, ticks: Tick, grouping?: readonly number[]): GridBeat[] {
  const starts = beatStarts(meter, grouping)
  const last = starts.at(-1)
  const step = last ? barTicks(meter) - last.tick : TICKS_PER_BEAT
  const beats = starts.filter(({ tick }) => tick < ticks)
  for (let tick = barTicks(meter); tick < ticks; tick += step) beats.push({ tick, accent: false })
  return beats
}

interface BarGrid {
  readonly start: Tick
  readonly beats: readonly GridBeat[]
}

export function barGrid({ bars, meter }: BarsInMeter, index: number): BarGrid {
  const bar = bars[index]
  if (!bar) return { start: 0, beats: beatsIn(meter, barTicks(meter)) }
  const own = bar.meter ?? meter
  const before = beatsBefore(bars, index, meter)
  return before > 0
    ? {
        start: bar.startTick - Math.round(before * TICKS_PER_BEAT),
        beats: beatsIn(own, barTicks(own), bar.grouping),
      }
    : {
        start: bar.startTick,
        beats: beatsIn(own, Math.round(bar.beats * TICKS_PER_BEAT), bar.grouping),
      }
}

export const barAt = (bars: readonly GridBar[], tick: Tick): number =>
  partitionPoint(bars, ({ startTick }) => startTick <= tick) - 1

export function gridAt(music: BarsInMeter): (tick: Tick) => BarGrid {
  const grids: BarGrid[] = []
  return (tick) => {
    const index = Math.max(0, barAt(music.bars, tick))
    return (grids[index] ??= barGrid(music, index))
  }
}

export function countInBeats(music: BarsInMeter, fromTick: Tick): GridBeat[] {
  const index = barAt(music.bars, fromTick)
  if (index < 0) return []
  const { start, beats } = barGrid(music, index)
  const bar = music.bars[index]
  const meter = bar?.meter ?? music.meter
  const full = barTicks(meter)
  const before = beatsIn(meter, full, bar?.grouping)
  return [
    ...before.map((beat) => ({ ...beat, tick: start - full + beat.tick })),
    ...beats.map((beat) => ({ ...beat, tick: start + beat.tick })),
  ].filter(({ tick }) => tick >= fromTick - full && tick < fromTick)
}

export function barClicks(music: BarsInMeter, index: number): GridBeat[] {
  const bar = music.bars[index]
  if (!bar) return []
  const { start, beats } = barGrid(music, index)
  return beats
    .map((beat) => ({ ...beat, tick: start + beat.tick }))
    .filter(({ tick }) => tick >= bar.startTick)
}
