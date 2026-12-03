import { useEffect } from 'react'
import { selectSound, useSettings } from '@/entities/settings'
import { useServices } from '@/shared/lib/services'

/**
 * The room the learner chose in the Player's Audio panel, heard everywhere the app sounds (its one
 * home there; Flat's Audio › Room): told to the audio as it changes. Renders nothing.
 */
export function AudioRoom() {
  const { audio } = useServices()
  const room = useSettings((state) => selectSound(state).room)
  useEffect(() => {
    audio.room(room)
  }, [audio, room])
  return null
}
