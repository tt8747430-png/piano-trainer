import { useSyncExternalStore } from 'react'

const PAST_TOP_PX = 20

function subscribe(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true })
  return () => window.removeEventListener('scroll', onChange)
}

const pastTop = () => window.scrollY > PAST_TOP_PX

export const useScrolled = (): boolean => useSyncExternalStore(subscribe, pastTop)
