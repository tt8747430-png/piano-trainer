import { useMemo } from 'react'
import { usePieceInversions } from '@/features/choose-diagram-inversion'
import { diagramChord, diagramMarks, type PracticeState } from '@/features/practice'
import type { Performance } from '@/shared/lib/arrangement'
import { rangeOf, type KeyRange, type Midi } from '@/shared/lib/music'
import type { KeyMark } from '@/shared/ui'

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
