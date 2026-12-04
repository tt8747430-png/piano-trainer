import { useSyncExternalStore } from 'react'
import type { PedalKind } from '@/shared/lib/schedule'
import { useServices } from './use-services'

export function usePedal(pedal: PedalKind = 'sustain'): boolean {
  const { audio } = useServices()
  return useSyncExternalStore(audio.onSounding, () => audio.pedals()[pedal])
}
