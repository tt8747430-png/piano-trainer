import { useSyncExternalStore } from 'react'
import type { Midi } from '@piano/music'
import { useServices } from './use-services'

export function useSoundingKeys(
  which: 'sounding' | 'struck' | 'live' = 'sounding',
): ReadonlySet<Midi> {
  const { audio } = useServices()
  return useSyncExternalStore(audio.onSounding, audio[which])
}
