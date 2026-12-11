import { useEffect } from 'react'
import { selectSound, useSettings } from '@/entities/settings'
import { useServices } from '@/shared/lib/services'

export function AudioRoom() {
  const { audio } = useServices()
  const room = useSettings((state) => selectSound(state).room)
  useEffect(() => {
    audio.room(room)
  }, [audio, room])
  return null
}
