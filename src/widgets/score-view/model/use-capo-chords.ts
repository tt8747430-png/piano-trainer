import { useMemo } from 'react'
import { withCapo } from '@piano/music/arrangement'
import type { TimedMusic } from '@piano/music/notation'
import { useScoreLook } from '@piano/ui/score'

export function useCapoChords({
  chords,
  key,
  bars,
}: Pick<TimedMusic, 'chords' | 'key' | 'bars'>): TimedMusic['chords'] {
  const { capo } = useScoreLook()
  return useMemo(() => withCapo(chords, { key, bars }, capo), [chords, key, bars, capo])
}
