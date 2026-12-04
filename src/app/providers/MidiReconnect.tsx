import { useEffect } from 'react'
import { selectMidi, useSettingsStoreApi } from '@/entities/settings'
import { useServices } from '@/shared/lib/services'

export function MidiReconnect() {
  const { midi } = useServices()
  const settings = useSettingsStoreApi()
  useEffect(() => {
    if (selectMidi(settings.getState()).input) void midi?.reconnect()
  }, [midi, settings])
  return null
}
