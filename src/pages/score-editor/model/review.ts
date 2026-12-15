import { handsOf, takeGrids, type HandSplit, type QuantisedNote } from '@/entities/take'
import {
  barTicks,
  isCompound,
  pitchClass,
  spellInKey,
  TICKS_PER_BEAT,
  type Key,
  type Meter,
  type Midi,
} from '@/shared/lib/music'
import type { Duration, TimedMusic } from '@/shared/lib/notation'

const TRIPLET = { num: 3, numbase: 2 } as const

const spelledInKey = (key: Midi, signature: Key) => spellInKey(pitchClass(key), signature)

export const reviewGrids = (meter: Meter): readonly Duration[] =>
  isCompound(meter)
    ? takeGrids(meter)
    : [
        { value: 4, dots: 0 },
        { value: 8, dots: 0 },
        { value: 16, dots: 0 },
        { value: 4, dots: 0, tuplet: TRIPLET },
        { value: 8, dots: 0, tuplet: TRIPLET },
      ]

export const gridKey = ({ value, dots, tuplet }: Duration): string =>
  `${value}${dots === 1 ? '.' : ''}${tuplet ? 't' : ''}`

export function reviewMusic(
  notes: readonly QuantisedNote[],
  { key, meter, split }: { readonly key: Key; readonly meter: Meter; readonly split: HandSplit },
): TimedMusic {
  const bar = barTicks(meter)
  const end = notes.reduce((latest, n) => Math.max(latest, n.startTick + n.durationTicks), 0)
  const count = Math.max(1, Math.ceil(end / bar))
  return {
    key,
    meter,
    bars: Array.from({ length: count }, (_, i) => ({
      startTick: i * bar,
      beats: bar / TICKS_PER_BEAT,
    })),
    notes: handsOf(notes, split).map((n) => ({
      midi: n.midi,
      spelled: spelledInKey(n.midi, key),
      hand: n.hand,
      startTick: n.startTick,
      durationTicks: n.durationTicks,
      ...(n.articulation || n.grace
        ? {
            marks: {
              ...(n.articulation ? { articulations: [n.articulation] } : {}),
              ...(n.grace
                ? { grace: n.grace.map((g) => ({ midi: g, spelled: spelledInKey(g, key) })) }
                : {}),
            },
          }
        : {}),
    })),
    chords: [],
  }
}
