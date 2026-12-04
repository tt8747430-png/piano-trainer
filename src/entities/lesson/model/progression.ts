import { parseNumerals, type Key, type Numeral, type ChordSize } from '@/shared/lib/music'
import type { LessonProgression } from './types'

interface ProgressionInKey {
  readonly numerals: readonly Numeral[]
  readonly key: Key
  readonly size: ChordSize
}

export function readProgression({
  numerals,
  key,
  size = 'triads',
}: LessonProgression): ProgressionInKey {
  const read = parseNumerals(numerals)
  if (!read) throw new RangeError(`A lesson's progression "${numerals}" cannot be read`)
  return { numerals: read, key, size }
}
