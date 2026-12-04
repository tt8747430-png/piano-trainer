import type { Performance } from '@/shared/lib/arrangement'
import { printedNote, spellInKey, type PitchClass } from '@/shared/lib/music'

export function spellPitchClass(
  performance: Performance,
  chord: number | undefined,
  pc: PitchClass,
): string {
  const played = chord === undefined ? undefined : performance.chords[chord]
  const tone = played?.tones.find((t) => t.pitchClass === pc)
  return printedNote(tone?.note ?? spellInKey(pc, performance.key))
}
