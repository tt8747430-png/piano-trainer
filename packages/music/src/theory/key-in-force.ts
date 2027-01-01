import type { Key } from './key'
import { partitionPoint } from './partition-point'
import type { Tick } from './time'

export interface KeyedBars {
  readonly key: Key
  readonly bars: readonly { readonly startTick: Tick; readonly key?: Key }[]
}

export const keyInForce = ({ key, bars }: KeyedBars, tick: Tick): Key =>
  bars[partitionPoint(bars, (bar) => bar.startTick <= tick) - 1]?.key ?? key
