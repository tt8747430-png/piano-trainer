import { useMemo } from 'react'
import type { BookPattern, Patterns } from '@/entities/pattern'
import type { Piece } from '@/entities/piece'
import { patternSample, type PatternSample } from './pattern-sample'

export function usePatternSample(
  pattern: BookPattern,
  patterns: Patterns,
  over?: Piece,
): PatternSample {
  return useMemo(() => patternSample(pattern, patterns, over), [pattern, patterns, over])
}
