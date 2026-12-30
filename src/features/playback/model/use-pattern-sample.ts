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
import type { PlayHandle } from '@/shared/api/audio'
import type { Tick } from '@piano/music'
import { patternSample, type PatternSample } from './pattern-sample'
import { passage } from './staff-taps'
import { useStaffPlayhead } from './use-staff-playhead'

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

export function useSampleNote(
  { music, tempo, from }: PatternSample,
  play: PlayHandle | null,
): Tick | null {
  const heard = useMemo(() => passage(music, from, Number.POSITIVE_INFINITY), [music, from])
  return useStaffPlayhead(play, heard, tempo, from)
}
