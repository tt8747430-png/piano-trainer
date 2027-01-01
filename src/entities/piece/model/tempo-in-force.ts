import {
  beatUnit,
  tempoChangeTick,
  tempoOfMark,
  tempoTermOf,
  type TempoUnit,
  type Tick,
} from '@piano/music'
import type { Draft } from './draft'
import { barMeter, barsOf } from './timeline'

export interface TempoInForce {
  readonly tempo: number
  readonly unit?: TempoUnit | undefined
  readonly text?: string | undefined
}

export function tempoInForce(draft: Draft, tick: Tick): TempoInForce {
  const last = barsOf(draft)
    .flatMap(({ index, start, bar }) =>
      (bar.tempoChanges ?? []).map((change) => ({
        change,
        meter: barMeter(draft, index),
        at: start + tempoChangeTick(change),
      })),
    )
    .findLast(({ at }) => at <= tick)
  if (!last) return { tempo: draft.tempo, unit: draft.tempoUnit, text: draft.tempoText }
  const { change, meter } = last
  return {
    tempo: tempoOfMark(change.tempo, change.unit ?? beatUnit(meter), meter),
    unit: change.unit,
    text: change.text ?? (change.word && tempoTermOf(change.word)?.text),
  }
}
