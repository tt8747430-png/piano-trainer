import { useEffect } from 'react'
import { selectSound, useSettings } from '@/entities/settings'
import { useServices } from '@/shared/lib/services'

export function AudioRoom() {
  const { audio } = useServices()
  const room = useSettings((state) => selectSound(state).room)
  const tuning = useSettings((state) => selectSound(state).tuning)
  useEffect(() => {
    audio.room(room)
  }, [audio, room])
  useEffect(() => {
    audio.tune(tuning)
  }, [audio, tuning])
  return null
}
