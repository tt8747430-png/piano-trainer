import { useEffect, useState, type RefObject } from 'react'

const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'])

export interface Follow {
  readonly following: boolean
  readonly paused: boolean
  readonly returns: number
  resume(): void
}

export function useFollow(box: RefObject<HTMLElement | null>, playing: boolean): Follow {
  const [paused, setPaused] = useState(false)
  const [returns, setReturns] = useState(0)
  const [wasPlaying, setWasPlaying] = useState(playing)
  if (playing !== wasPlaying) {
    setWasPlaying(playing)
    if (!playing) setPaused(false)
  }
  const resume = () => {
    setPaused(false)
    setReturns((count) => count + 1)
  }

  useEffect(() => {
    const element = box.current
    if (!element || !playing) return
    const byHand = () => setPaused(true)
    const onKey = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) byHand()
    }
    element.addEventListener('wheel', byHand, { passive: true })
    element.addEventListener('touchmove', byHand, { passive: true })
    element.addEventListener('keydown', onKey)
    return () => {
      element.removeEventListener('wheel', byHand)
      element.removeEventListener('touchmove', byHand)
      element.removeEventListener('keydown', onKey)
    }
  }, [box, playing])

  return { following: !paused, paused, returns, resume }
}
