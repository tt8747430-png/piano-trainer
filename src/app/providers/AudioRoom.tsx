import { useEffect } from 'react'
import { selectPlayback, selectSound, useSettings } from '@/entities/settings'
import { useServices } from '@/shared/lib/services'

export function AudioRoom() {
  const { audio } = useServices()
  const room = useSettings((state) => selectSound(state).room)
  const tuning = useSettings((state) => selectSound(state).tuning)
  const keyboard = useSettings((state) => selectSound(state).keyboard)
  const lean = useSettings((state) => selectPlayback(state).lowCpu)
  useEffect(() => {
    audio.room(room)
  }, [audio, room])
  useEffect(() => {
    audio.tune(tuning)
  }, [audio, tuning])
  useEffect(() => {
    audio.keyboard(keyboard)
  }, [audio, keyboard])
  useEffect(() => {
    audio.lean(lean)
  }, [audio, lean])
  return null
}
