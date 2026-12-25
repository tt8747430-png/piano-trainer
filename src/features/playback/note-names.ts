import type { Performance } from '@/shared/lib/arrangement'
import { spellInKey, type PitchClass, type SpelledNote } from '@/shared/lib/music'

export function spellPitchClass(
  performance: Performance,
  chord: number | undefined,
  pc: PitchClass,
): SpelledNote {
  const played = chord === undefined ? undefined : performance.chords[chord]
  const tone = played?.tones.find((t) => t.pitchClass === pc)
  return tone?.note ?? spellInKey(pc, performance.key)
}
