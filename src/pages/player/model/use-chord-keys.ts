import type { KeyMark } from '@piano/ui/music'
import { useMemo } from 'react'
import { usePieceInversions } from '@/features/preferences'
import { diagramChord, diagramMarks, type PracticeState } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import { rangeOf, type KeyRange, type Midi } from '@piano/music'

const NO_MARKS: ReadonlyMap<Midi, KeyMark> = new Map()

export function useChordKeys(
  performance: Performance,
  state: Pick<PracticeState, 'mode' | 'beatGroup'>,
  chordView: boolean,
): { readonly marks: ReadonlyMap<Midi, KeyMark>; readonly inView: KeyRange | undefined } | null {
  const chosen = usePieceInversions()?.chosen
  const listening = chordView && state.mode === 'listen'
  const chord = performance.beatGroups[state.beatGroup]?.chord
  return useMemo(() => {
    if (!listening) return null
    const drawn = chord === undefined ? null : diagramChord(performance, chord, chosen)
    return drawn
      ? { marks: diagramMarks(drawn), inView: rangeOf(drawn.keys) }
      : { marks: NO_MARKS, inView: undefined }
  }, [listening, performance, chord, chosen])
}
