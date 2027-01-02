import type { ChordRange } from '@piano/ui/lib'
import { midi, PIANO, WHITE_KEYS, type Midi } from '@piano/music'
import { chordPerformance, type ChordView } from './chord-view'

export const RANGE_WHITES: Record<Exclude<ChordRange, 'chord'>, number> = { two: 14, four: 28 }

function chordRange(
  midis: readonly Midi[],
  range: ChordRange,
  from: Midi | null,
): { readonly low: Midi; readonly high: Midi } {
  const low = Math.min(...midis)
  const high = Math.max(...midis)
  if (range === 'chord') return { low: midi(low), high: midi(high) }
  const whites = RANGE_WHITES[range]
  const inReach = (at: number) => Math.max(0, Math.min(WHITE_KEYS.length - whites, at))
  const whiteFrom = (start: number) => {
    const found = WHITE_KEYS.findIndex((key) => key >= start)
    return found < 0 ? WHITE_KEYS.length : found
  }
  const lowest = WHITE_KEYS.findLastIndex((key) => key <= low)
  const highest = whiteFrom(high)
  const fromC = whiteFrom(Math.floor(low / 12) * 12 - (range === 'four' ? 12 : 0))
  const at = inReach(
    from === null ? Math.min(lowest, Math.max(fromC, highest - whites + 1)) : whiteFrom(from),
  )
  const end = from === null ? Math.max(highest, at + whites - 1) : at + whites - 1
  return { low: WHITE_KEYS[at] ?? PIANO.from, high: WHITE_KEYS[end] ?? PIANO.to }
}

export const framedChord = (chord: ChordView, range: ChordRange, from: Midi | null) =>
  chordRange(
    chordPerformance(chord).map((note) => note.midi),
    range,
    from,
  )
