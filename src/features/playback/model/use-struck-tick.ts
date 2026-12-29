import { useCallback, useMemo, useSyncExternalStore } from 'react'
import type { Tick } from '@piano/music'
import type { TimedMusic } from '@piano/music/notation'
import { useServices } from '@/shared/lib/services'
import { struckTick } from './struck-tick'

export function useStruckTick(music: TimedMusic, playing: boolean): Tick | null {
  const { audio } = useServices()
  const columns = useMemo(
    () =>
      [...new Set(music.notes.map((note) => note.startTick))].map((tick) => ({
        tick,
        keys: [
          ...new Set(
            music.notes.filter((note) => note.startTick === tick).map((note) => note.midi),
          ),
        ].toSorted((a, b) => a - b),
      })),
    [music],
  )
  const at = useCallback(
    () => (playing ? struckTick(columns, audio.struck()) : null),
    [audio, columns, playing],
  )
  return useSyncExternalStore(audio.onSounding, at)
}
