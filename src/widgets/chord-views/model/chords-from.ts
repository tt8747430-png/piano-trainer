import type { Performance } from '@/shared/lib/arrangement'
import type { Tick } from '@/shared/lib/music'

/**
 * A chord of a symbol where it next starts from a tick, else where it first does: where a tap on its
 * diagram takes the cursor (ADR 0108). None where the music has no such chord.
 */
export function chordNear(performance: Performance, symbol: string, tick: Tick): number | null {
  const { chords } = performance
  const after = chords.findIndex((chord) => chord.symbol === symbol && chord.startTick >= tick)
  const found = after >= 0 ? after : chords.findIndex((chord) => chord.symbol === symbol)
  return found < 0 ? null : found
}
