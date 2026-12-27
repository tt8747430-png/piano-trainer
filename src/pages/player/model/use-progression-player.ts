import { usePatternsRepository, type PatternFit } from '@/entities/pattern'
import { useMemo } from 'react'
import { arrangeProgression, PROGRESSION, type ProgressionChoice } from '@/features/playback'
import { usePracticePlayer } from '@/widgets/player'
import {
  progressionChoice,
  progressionFit,
  progressionPatch,
  type ProgressionChange,
  type ProgressionSearch,
} from './progression-search'
import type { PlayerOf } from './player-of'
import { shownHand } from './run-music'

export function useProgressionPlayer(
  search: ProgressionSearch,
  setSearch: (patch: Partial<ProgressionSearch>) => void,
): PlayerOf<ProgressionChoice, ProgressionChange> & { readonly fit: PatternFit } {
  const patterns = usePatternsRepository()
  const { p, key, pattern, rh, lh, inversion, nearest, chordSize, walk } = search
  const choice = useMemo(
    () =>
      progressionChoice({ p, key, pattern, rh, lh, inversion, nearest, chordSize, walk }, patterns),
    [p, key, pattern, rh, lh, inversion, nearest, chordSize, walk, patterns],
  )
  const performance = useMemo(() => arrangeProgression(choice, patterns), [choice, patterns])
  const player = usePracticePlayer(
    performance,
    shownHand(performance, search),
    setSearch,
    PROGRESSION.tempo,
  )
  return {
    choice,
    performance,
    player,
    fit: progressionFit(choice.walk),
    changeSetup: (change) => setSearch(progressionPatch(change)),
  }
}
