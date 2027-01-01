import { useMemo } from 'react'
import { withCapo } from '@piano/music/arrangement'
import { writtenChords, type Score, type StaffId, type TimedMusic } from '@piano/music/notation'
import { useScoreLook } from '@piano/ui/score'

export function useWrittenChords(
  { chords, key, bars }: Pick<TimedMusic, 'chords' | 'key' | 'bars'>,
  score: Score,
  [top]: readonly StaffId[],
): TimedMusic['chords'] {
  const { capo } = useScoreLook()
  return useMemo(
    () => writtenChords(score, withCapo(chords, { key, bars }, capo), top),
    [chords, key, bars, capo, score, top],
  )
}
