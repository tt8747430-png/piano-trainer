import type { Performance } from '@/shared/lib/arrangement'
import type { Tick } from '@/shared/lib/music'

export function chordNear(performance: Performance, symbol: string, tick: Tick): number | null {
  const { chords } = performance
  const after = chords.findIndex((chord) => chord.symbol === symbol && chord.startTick >= tick)
  const found = after >= 0 ? after : chords.findIndex((chord) => chord.symbol === symbol)
  return found < 0 ? null : found
}
