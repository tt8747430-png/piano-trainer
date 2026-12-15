import { useCallback, useSyncExternalStore } from 'react'
import type { PlayHandle } from '@/shared/api/audio'
import { useServices } from './use-services'

export function usePlayhead(play: PlayHandle | null, onsets: readonly number[]): number | null {
  const { audio } = useServices()
  const at = useCallback(() => {
    if (!play || !audio.isPlaying(play)) return null
    const elapsed = audio.now() - play.from + 0.01
    let reached: number | null = null
    for (const [index, onset] of onsets.entries()) if (onset <= elapsed) reached = index
    return reached
  }, [audio, play, onsets])
  return useSyncExternalStore(audio.onSounding, at)
}
