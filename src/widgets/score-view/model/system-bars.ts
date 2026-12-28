import type { PlacedBar } from '@/entities/piece'
import { printedBarNumber, type Tick } from '@piano/music'
import { xAtTick, type ScoreLayout } from '@piano/ui/score'
import type { SystemBars } from './system-music'

export const barHolding = ({ bars }: SystemBars, tick: Tick): PlacedBar | undefined =>
  bars.find((placed) => tick >= placed.start && tick < placed.start + placed.bar.ticks)

export const barNumberOf = ({ numbers, pickup }: SystemBars, index: number): number =>
  numbers[index] ?? printedBarNumber([], index, pickup)

export const barNumberAt = (system: SystemBars, tick: Tick): number =>
  barNumberOf(system, barHolding(system, tick)?.index ?? system.bars[0]?.index ?? 0)

export const placeXOf =
  (layout: ScoreLayout, { start }: SystemBars) =>
  (tick: Tick): number =>
    xAtTick(layout, tick - start)
