import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { PlayHandle } from '@/shared/api/audio'
import { sampledNotes, type Sound } from '@/shared/lib/schedule'
import { usePlay } from './use-play'
import { useServices } from './use-services'

interface Playback<Id extends string | number> {
  readonly playing: Id | null
  toggle(id: Id, sounds: () => readonly Sound[]): void
  start(id: Id, sounds: readonly Sound[]): void
  stop(only?: Id): void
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
  const asked = useRef<{ readonly id: Id } | null>(null)
  const left = useRef(false)
  useEffect(() => {
    left.current = false
    return () => {
      left.current = true
    }
  }, [])
  useEffect(
    () => () => {
      asked.current = null
      if (latest.current && audio.isPlaying(latest.current)) audio.stop()
    },
    [audio],
  )
  const begin = useCallback(
    (id: Id, sounds: readonly Sound[]) => {
      const started = play(sounds)
      latest.current = started
      setStarted({ id, play: started })
    },
    [play],
  )
  const start = useCallback(
    (id: Id, sounds: readonly Sound[]) => {
      if (left.current) return
      const ask = { id }
      asked.current = ask
      if (!sounds.some((sound) => sound.kind === 'note')) return begin(id, sounds)
      void Promise.all([audio.soundsReady(), audio.need(sampledNotes(sounds))]).then(() => {
        if (asked.current === ask) begin(id, sounds)
      })
    },
    [audio, begin],
  )
  const stop = useCallback(
    (only?: Id) => {
      if (only !== undefined && asked.current?.id !== only) return
      asked.current = null
      if (latest.current && audio.isPlaying(latest.current)) audio.stop()
      latest.current = null
      setStarted(null)
    },
    [audio],
  )
  const toggle = useCallback(
    (id: Id, sounds: () => readonly Sound[]) => (playing === id ? stop() : start(id, sounds())),
    [start, stop, playing],
  )
  return { playing, toggle, start, stop, handle: playing === null ? null : (started?.play ?? null) }
}
