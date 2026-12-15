import { useEffect } from 'react'
import { useServices } from '@/shared/lib/services'

const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'keydown'] as const

const activated = () => navigator.userActivation?.isActive ?? true

export function AudioUnlock() {
  const { audio } = useServices()

  useEffect(() => {
    const unlock = () => {
      if (activated()) audio.prime()
    }
    for (const gesture of GESTURES) window.addEventListener(gesture, unlock, true)
    return () => {
      for (const gesture of GESTURES) window.removeEventListener(gesture, unlock, true)
    }
  }, [audio])

  return null
}
