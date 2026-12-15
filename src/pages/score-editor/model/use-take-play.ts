import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { takeBarStart, takeSoundsFrom, type Take, type TakeId } from '@/entities/take'
import { PLAY_DELAY, type PlayHandle } from '@/shared/api/audio'
import { useServices } from '@/shared/lib/services'

interface TakePlaying {
  readonly id: TakeId
  readonly at: number
  readonly fromMs: number
}

interface TakePlay {
  readonly playing: TakePlaying | null
  playFrom(take: Take, bar: number): void
  stop(): void
}

export function useTakePlay(): TakePlay {
  const { audio } = useServices()
  const [started, setStarted] = useState<(TakePlaying & { readonly handle: PlayHandle }) | null>(
    null,
  )
  const sounding = useSyncExternalStore(
    audio.onSounding,
    () => started !== null && audio.isPlaying(started.handle),
  )
  const playing = useMemo(
    () => (sounding && started ? { id: started.id, at: started.at, fromMs: started.fromMs } : null),
    [sounding, started],
  )
  const latest = useRef<PlayHandle | null>(null)
  useEffect(
    () => () => {
      if (latest.current && audio.isPlaying(latest.current)) audio.stop()
    },
    [audio],
  )
  return {
    playing,
    playFrom(take, bar) {
      void audio.unlock()
      audio.stop()
      const fromMs = takeBarStart(take, bar)
      const at = audio.now() + PLAY_DELAY
      const handle = audio.play(takeSoundsFrom(take, fromMs), at)
      latest.current = handle
      setStarted({ id: take.id, handle, at, fromMs })
    },
    stop() {
      audio.stop()
      latest.current = null
      setStarted(null)
    },
  }
}
