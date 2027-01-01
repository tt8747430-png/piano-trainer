import { useEffect, useSyncExternalStore } from 'react'
import { pianoSound } from '@/shared/api/audio'

export function usePianoSound() {
  const sound = useSyncExternalStore(pianoSound.subscribe, pianoSound.current)
  useEffect(() => void pianoSound.measure(), [])
  return { sound, download: pianoSound.download, remove: pianoSound.remove }
}

export type PianoSoundControl = ReturnType<typeof usePianoSound>
