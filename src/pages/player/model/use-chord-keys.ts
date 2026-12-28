import type { KeyMarks } from '@piano/ui/music'
import { useMemo } from 'react'
import { usePieceInversions } from '@/features/preferences'
import { diagramChord, diagramMarks, type PracticeState } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'

const NO_MARKS: KeyMarks = new Map()

export function useChordKeys(
  performance: Performance,
  state: Pick<PracticeState, 'mode' | 'beatGroup'>,
  chordView: boolean,
): KeyMarks | null {
  const chosen = usePieceInversions()?.chosen
  const listening = chordView && state.mode === 'listen'
  const chord = performance.beatGroups[state.beatGroup]?.chord
  return useMemo(() => {
    if (!listening) return null
    const drawn = chord === undefined ? null : diagramChord(performance, chord, chosen)
    return drawn ? diagramMarks(drawn) : NO_MARKS
  }, [listening, performance, chord, chosen])
}
