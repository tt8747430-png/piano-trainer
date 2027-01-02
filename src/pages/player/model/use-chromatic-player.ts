import { usePatternsRepository } from '@/entities/pattern'
import { useMemo } from 'react'
import { arrangeChromatic, CHROMATIC, type ChromaticChoice } from '@/features/playback'
import {
  chromaticChoice,
  chromaticPatch,
  type ChromaticChange,
  type ChromaticSearch,
} from './chromatic-search'
import type { PlayerOf } from './player-of'
import { shownHand } from './run-music'
import { useTimedPlayer } from './use-timed-player'

export function useChromaticPlayer(
  search: ChromaticSearch,
  setSearch: (patch: Partial<ChromaticSearch>) => void,
): PlayerOf<ChromaticChoice, ChromaticChange> {
  const patterns = usePatternsRepository()
  const { chords, root, direction, pattern, rh, lh, inversion, nearest } = search
  const choice = useMemo(
    () =>
      chromaticChoice({ chords, root, direction, pattern, rh, lh, inversion, nearest }, patterns),
    [chords, root, direction, pattern, rh, lh, inversion, nearest, patterns],
  )
  const performance = useMemo(() => arrangeChromatic(choice, patterns), [choice, patterns])
  const { player } = useTimedPlayer(
    performance,
    shownHand(performance, search),
    setSearch,
    CHROMATIC.tempo,
  )
  return {
    choice,
    performance,
    player,
    changeSetup: (change) => setSearch(chromaticPatch(change)),
  }
}
