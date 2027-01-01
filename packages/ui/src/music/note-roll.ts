import { MIDDLE_C, TICKS_PER_BEAT, type Hand, type Midi } from '@piano/music'

export interface RollNote {
  readonly midi: Midi
  readonly at: number
  readonly held: number
  readonly hand: Hand
  readonly faint?: boolean
}

export interface Roll {
  readonly notes: readonly RollNote[]
  readonly count?: number
  readonly bars: readonly { readonly at: number; readonly number: number }[]
  readonly length: number
}

interface PlayedTake {
  readonly notes: readonly { readonly midi: Midi; readonly at: number; readonly held: number }[]
  readonly bars: readonly number[]
  readonly length: number
  readonly fromBar: number
  readonly written?: readonly number[]
  readonly tempo: number
}

export interface HandedNote {
  readonly midi: Midi
  readonly startTick: number
  readonly durationTicks: number
  readonly hand: Hand
}

const NO_NOTES = { lowest: 60, highest: 72 }

export function lanesOf(
  notes: readonly RollNote[],
  split: Midi | undefined,
): { readonly lowest: number; readonly highest: number } {
  const keys = notes.map((note) => note.midi)
  const { lowest, highest } =
    keys.length === 0 ? NO_NOTES : { lowest: Math.min(...keys) - 1, highest: Math.max(...keys) + 1 }
  return split === undefined
    ? { lowest, highest }
    : { lowest: Math.min(lowest, split - 1), highest: Math.max(highest, split) }
}

export function takeRoll(
  take: PlayedTake,
  {
    quantised,
    played = true,
    split = MIDDLE_C,
  }: {
    readonly quantised?: readonly HandedNote[] | undefined
    readonly played?: boolean
    readonly split?: Midi | undefined
  } = {},
): Roll {
  const msOf = (ticks: number) => (ticks / TICKS_PER_BEAT) * (60_000 / take.tempo)
  const handOf = (key: Midi, at: number): Hand => {
    const same = quantised?.filter((note) => note.midi === key) ?? []
    const away = (note: HandedNote) => Math.abs(msOf(note.startTick) - at)
    return same.toSorted((a, b) => away(a) - away(b))[0]?.hand ?? (key >= split ? 'rh' : 'lh')
  }
  return {
    length: take.bars.at(-1) ?? take.length,
    count: take.notes.length,
    bars: take.bars
      .slice(0, -1)
      .map((at, i) => ({ at, number: (take.written?.[i] ?? take.fromBar - 1 + i) + 1 })),
    notes: [
      ...(played
        ? take.notes.map(({ midi: key, at, held }) => ({
            midi: key,
            at,
            held,
            hand: handOf(key, at),
            faint: quantised !== undefined,
          }))
        : []),
      ...(quantised ?? []).map((note) => ({
        midi: note.midi,
        at: msOf(note.startTick),
        held: msOf(note.durationTicks),
        hand: note.hand,
      })),
    ],
  }
}

export function barIndexAt({ bars }: Pick<Roll, 'bars'>, ms: number): number {
  return Math.max(
    0,
    bars.findLastIndex((bar) => bar.at <= ms),
  )
}
