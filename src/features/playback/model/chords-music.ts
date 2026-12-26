import {
  isWrittenKey,
  MIDDLE_C,
  note,
  pitchClass,
  plainSpelling,
  spellChord,
  TICKS_PER_BEAT,
  type Chord,
  type Key,
  type Midi,
  type SpelledNote,
} from '@/shared/lib/music'
import type { TimedMusic, TimedNote } from '@/shared/lib/notation'

const WHOLE_BAR = 4 * TICKS_PER_BEAT
const NO_KEY: Key = { tonic: note('C'), minor: false }

function spelledIn(chord: Chord, key: Midi): SpelledNote {
  const tone = spellChord(chord.root, chord.quality).find(
    (each) => each.pitchClass === pitchClass(key),
  )
  if (tone) return tone.note
  if (chord.bass) return chord.bass
  return plainSpelling(pitchClass(key), true)
}

export function chordsMusic(
  chords: readonly {
    readonly chord: Chord
    readonly symbol: string
    readonly keys: readonly Midi[]
  }[],
  { symbols = true, key = NO_KEY }: { readonly symbols?: boolean; readonly key?: Key } = {},
): TimedMusic {
  return {
    key: isWrittenKey(key) ? key : NO_KEY,
    meter: '4/4',
    bars: chords.map((_, i) => ({ startTick: i * WHOLE_BAR, beats: 4 })),
    chords: symbols ? chords.map(({ symbol }, i) => ({ startTick: i * WHOLE_BAR, symbol })) : [],
    notes: chords.flatMap(({ chord, keys }, i) =>
      keys.map((played): TimedNote => ({
        midi: played,
        spelled: spelledIn(chord, played),
        hand: played < MIDDLE_C ? 'lh' : 'rh',
        startTick: i * WHOLE_BAR,
        durationTicks: WHOLE_BAR,
      })),
    ),
  }
}
