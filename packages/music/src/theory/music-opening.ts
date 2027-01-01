import type { Key } from './key'
import type { Meter, TempoUnit } from './time'

export interface TimeAndTempo {
  readonly timeSymbol?: true
  readonly timeHidden?: true
  readonly tempoUnit?: TempoUnit
  readonly tempoText?: string
  readonly tempoTo?: number
}

export interface MusicOpening extends TimeAndTempo {
  readonly key: Key
  readonly meter: Meter
}
