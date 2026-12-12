import { useMemo } from 'react'
import type { BookPattern, PatternBook } from '@/entities/pattern'
import type { Piece } from '@/entities/piece'
import { patternSample, type PatternSample } from './pattern-sample'

export function usePatternSample(
  pattern: BookPattern,
  book: PatternBook,
  over?: Piece,
): PatternSample {
  return useMemo(() => patternSample(pattern, book, over), [pattern, book, over])
}
