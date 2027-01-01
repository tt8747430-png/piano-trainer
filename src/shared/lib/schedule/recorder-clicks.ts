import { beatsPerBar, TICKS_PER_BEAT, type Meter, type Tick } from '@piano/music'
import { barClicks, countInBeats, secondsFor, type GridBar } from './grid'
import type { ClickSound } from './schedule'

export interface ClickPlan {
  readonly bars: readonly GridBar[]
  readonly meter: Meter
  readonly from: number
  readonly tempo: number
  readonly click: boolean
  readonly longest: number
  readonly countIn?: number
}

interface RecorderClicks {
  readonly sounds: readonly ClickSound[]
  readonly downbeat: number
  readonly barStarts: readonly number[]
}

export function recorderClicks({
  bars,
  meter,
  from,
  tempo,
  click,
  longest,
  countIn = 1,
}: ClickPlan): RecorderClicks {
  const fromTick = bars[from]?.startTick ?? 0
  const one = countInBeats({ bars, meter }, fromTick)
  const bar = beatsPerBar(bars[from]?.meter ?? meter) * TICKS_PER_BEAT
  const counted =
    countIn <= 0
      ? []
      : Array.from({ length: countIn }, (_, i) => countIn - 1 - i).flatMap((back) =>
          one.map((beat) => ({ ...beat, tick: beat.tick - back * bar })),
        )
  const at = (tick: Tick) => secondsFor(tick - (counted[0]?.tick ?? fromTick), tempo)
  const after = (tick: Tick) => secondsFor(tick - fromTick, tempo)

  const timeline: GridBar[] = [...bars]
  const last = bars.at(-1)
  const beats = beatsPerBar(last?.meter ?? meter)
  let end = last ? last.startTick + last.beats * TICKS_PER_BEAT : 0
  while (after(end) < longest) {
    timeline.push({ startTick: end, beats, meter: last?.meter, grouping: last?.grouping })
    end += beats * TICKS_PER_BEAT
  }
  const music = { bars: timeline, meter }
  const taken = timeline
    .map((bar, index) => ({ index, start: after(bar.startTick) }))
    .filter(({ index, start }) => index >= from && start < longest)

  const clicks = click
    ? taken
        .flatMap(({ index }) => barClicks(music, index))
        .filter(({ tick }) => after(tick) < longest)
    : []
  return {
    sounds: [...counted, ...clicks].map(({ tick, accent }) => ({
      kind: 'click',
      at: at(tick),
      accent,
    })),
    downbeat: at(fromTick),
    barStarts: taken.map(({ start }) => start),
  }
}
