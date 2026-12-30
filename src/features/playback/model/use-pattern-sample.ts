import { useMemo } from 'react'
import {
  bookPatternOf,
  composePatterns,
  type BookPattern,
  type PatternDraft,
  type Patterns,
} from '@/entities/pattern'
import type { Piece } from '@/entities/piece'
import { unchanging } from '@/shared/lib'
import { patternSample, type PatternSample } from './pattern-sample'

const UNKEPT = { id: 'unkept', name: { en: '', ru: '' } }

export function usePatternSample(
  pattern: BookPattern,
  patterns: Patterns,
  over?: Piece,
): PatternSample {
  return useMemo(() => patternSample(pattern, patterns, over), [pattern, patterns, over])
}

export function useUnkeptPatternSample({ rh, lh }: Pick<PatternDraft, 'rh' | 'lh'>): PatternSample {
  return useMemo(() => {
    const pattern = bookPatternOf({ ...UNKEPT, rh, lh })
    return patternSample(
      pattern,
      composePatterns([{ items: () => [pattern], subscribe: unchanging }]),
    )
  }, [rh, lh])
}
