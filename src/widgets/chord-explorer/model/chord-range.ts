import type { ChordRange } from '@/shared/lib'
import { midi, WHITE_KEYS, type Midi } from '@/shared/lib/music'
import { chordPerformance, type ChordView } from './chord-view'

export const RANGE_WHITES: Record<Exclude<ChordRange, 'chord'>, number> = { two: 14, four: 28 }

function chordRange(
  midis: readonly Midi[],
  range: ChordRange,
  from: Midi | null = null,
): { readonly low: Midi; readonly high: Midi } {
  const low = Math.min(...midis)
  const high = Math.max(...midis)
  if (range === 'chord') return { low: midi(low), high: midi(high) }
  const whites = RANGE_WHITES[range]
  const start = from ?? Math.floor(low / 12) * 12 - (range === 'four' ? 12 : 0)
  const found = WHITE_KEYS.findIndex((key) => key >= start)
  const at = Math.max(
    0,
    Math.min(WHITE_KEYS.length - whites, found < 0 ? WHITE_KEYS.length : found),
  )
  return { low: WHITE_KEYS[at] ?? midi(21), high: WHITE_KEYS[at + whites - 1] ?? midi(108) }
}

export const framedChord = (chord: ChordView, range: ChordRange, from: Midi | null) =>
  chordRange(
    chordPerformance(chord).map((note) => note.midi),
    range,
    from,
  )
