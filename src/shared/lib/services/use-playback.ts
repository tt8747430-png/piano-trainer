import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { PlayHandle } from '@/shared/api/audio'
import type { Sound } from '@/shared/lib/schedule'
import { usePlay } from './use-play'
import { useServices } from './use-services'

interface Playback<Id extends string | number> {
  readonly playing: Id | null
  toggle(id: Id, sounds: () => readonly Sound[]): void
  start(id: Id, sounds: readonly Sound[]): void
  readonly handle: PlayHandle | null
}

export function usePlayback<Id extends string | number>(): Playback<Id> {
  const { audio } = useServices()
  const play = usePlay()
  const [started, setStarted] = useState<{ readonly id: Id; readonly play: PlayHandle } | null>(
    null,
  )
  const playing = useSyncExternalStore(audio.onSounding, () =>
    started !== null && audio.isPlaying(started.play) ? started.id : null,
  )
  const latest = useRef<PlayHandle | null>(null)
  useEffect(
    () => () => {
      if (latest.current && audio.isPlaying(latest.current)) audio.stop()
    },
    [audio],
  )
  const start = useCallback(
    (id: Id, sounds: readonly Sound[]) => {
      const started = play(sounds)
      latest.current = started
      setStarted({ id, play: started })
    },
    [play],
  )
  const toggle = useCallback(
    (id: Id, sounds: () => readonly Sound[]) => {
      if (playing !== id) return start(id, sounds())
      audio.stop()
      latest.current = null
      setStarted(null)
    },
    [audio, start, playing],
  )
  return { playing, toggle, start, handle: playing === null ? null : (started?.play ?? null) }
}
