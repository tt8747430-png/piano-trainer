import { usePatternBook } from '@/entities/pattern'
import { useMemo } from 'react'
import { arrangeChromatic, CHROMATIC, type ChromaticChoice } from '@/features/playback'
import { usePracticePlayer } from '@/widgets/practice-player'
import {
  chromaticChoice,
  chromaticPatch,
  type ChromaticChange,
  type ChromaticSearch,
} from './chromatic-search'
import type { PlayerOf } from './player-of'

export function useChromaticPlayer(
  search: ChromaticSearch,
  setSearch: (patch: Partial<ChromaticSearch>) => void,
): PlayerOf<ChromaticChoice, ChromaticChange> {
  const book = usePatternBook()
  const { chords, root, direction, pattern, rh, lh, inversion, nearest } = search
  const choice = useMemo(
    () => chromaticChoice({ chords, root, direction, pattern, rh, lh, inversion, nearest }, book),
    [chords, root, direction, pattern, rh, lh, inversion, nearest, book],
  )
  const performance = useMemo(() => arrangeChromatic(choice, book), [choice, book])
  const player = usePracticePlayer(performance, search, setSearch, CHROMATIC.tempo)
  return {
    choice,
    performance,
    player,
    changeSetup: (change) => setSearch(chromaticPatch(change)),
  }
}
