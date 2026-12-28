import { midi, type Midi } from '@piano/music'

export interface RolledTake {
  readonly notes: readonly RollNote[]
  readonly bars: readonly number[]
  readonly length: number
  readonly fromBar: number
  readonly tempo: number
}

interface RollNote {
  readonly midi: Midi
  readonly at: number
  readonly held: number
}

interface Roll {
  readonly lanes: readonly Midi[]
  readonly length: number
  readonly notes: readonly RollNote[]
  readonly bars: readonly { readonly at: number; readonly number: number }[]
}

const NO_NOTES = { lowest: 60, highest: 72 }

export function rollOf(take: RolledTake): Roll {
  const keys = take.notes.map((note) => note.midi)
  const { lowest, highest } =
    keys.length === 0 ? NO_NOTES : { lowest: Math.min(...keys) - 1, highest: Math.max(...keys) + 1 }
  return {
    lanes: Array.from({ length: highest - lowest + 1 }, (_, i) => midi(highest - i)),
    length: take.bars.at(-1) ?? take.length,
    notes: take.notes.map(({ midi: key, at, held }) => ({ midi: key, at, held })),
    bars: take.bars.slice(0, -1).map((at, i) => ({ at, number: take.fromBar + i })),
  }
}

export function barIndexAt(roll: Roll, ms: number): number {
  const index = roll.bars.findLastIndex((bar) => bar.at <= ms)
  return Math.max(0, index)
}
