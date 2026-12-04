import { useSyncExternalStore } from 'react'
import type { Midi } from '@/shared/lib/music'
import { useServices } from './use-services'

export function useSoundingKeys(
  which: 'sounding' | 'struck' | 'live' = 'sounding',
): ReadonlySet<Midi> {
  const { audio } = useServices()
  return useSyncExternalStore(audio.onSounding, audio[which])
}
