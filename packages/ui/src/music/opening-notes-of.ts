import {
  isCompound,
  letterIndex,
  TICKS_PER_BEAT,
  writtenOctave,
  type Meter,
  type Midi,
  type SpelledNote,
  type Tick,
} from '@piano/music'
import type { Opening, OpeningOnset } from './OpeningNotes'

export interface OpeningMusic {
  readonly meter: Meter
  readonly bars: readonly { readonly startTick: Tick }[]
  readonly notes: readonly {
    readonly midi: Midi
    readonly spelled: SpelledNote
    readonly startTick: Tick
    readonly durationTicks: Tick
  }[]
}

const MIDDLE_LINE = { treble: 4 * 7 + 6, bass: 3 * 7 + 1 } as const

export function openingNotesOf(
  { meter, bars, notes }: OpeningMusic,
  clef: Opening['clef'],
): Opening {
  const compound = isCompound(meter)
  const quarter = compound ? (TICKS_PER_BEAT * 2) / 3 : TICKS_PER_BEAT
  const inThree = meter === '3/4'
  const beamed = compound ? TICKS_PER_BEAT : (inThree ? 3 : 2) * quarter
  const onsets = new Map<Tick, OpeningOnset>()
  for (const note of notes.toSorted((a, b) => a.startTick - b.startTick)) {
    const { startTick, spelled } = note
    const bar = bars.findLastIndex((each) => each.startTick <= startTick)
    const intoBar = startTick - (bars[bar]?.startTick ?? 0)
    const before = onsets.get(startTick)
    const head = {
      step: writtenOctave(note.midi, spelled) * 7 + letterIndex(spelled.letter) - MIDDLE_LINE[clef],
      accidental: spelled.accidental,
    }
    onsets.set(startTick, {
      heads: [...(before?.heads ?? []), head],
      quarters: before?.quarters ?? note.durationTicks / quarter,
      bar,
      beam: Math.floor(intoBar / beamed),
    })
  }
  return { clef, onsets: [...onsets.values()] }
}
