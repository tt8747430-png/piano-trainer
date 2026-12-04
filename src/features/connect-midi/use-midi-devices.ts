import { useCallback, useSyncExternalStore } from 'react'
import type { MidiDevice } from '@/shared/api/midi'
import { useServices } from '@/shared/lib/services'

const NONE: readonly never[] = []
const NO_UNSUBSCRIBE = () => {}

export function useMidiDevices(): readonly MidiDevice[] {
  const { midi } = useServices()
  const subscribe = useCallback(
    (onChange: () => void) => (midi ? midi.onStatus(onChange) : NO_UNSUBSCRIBE),
    [midi],
  )
  return useSyncExternalStore(subscribe, () => midi?.devices() ?? NONE)
}
