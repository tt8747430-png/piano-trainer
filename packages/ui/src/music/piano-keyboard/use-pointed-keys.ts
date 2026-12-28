import { useEffect, useEffectEvent, useRef, type PointerEvent } from 'react'
import type { Midi } from '@piano/music'
import { usePresses } from '../../lib/use-presses'

const TAPPED = -1

export function usePointedKeys({
  onPress,
  onRelease,
}: {
  onPress: (key: Midi) => void
  onRelease: ((key: Midi) => void) | undefined
}) {
  const pointers = useRef(new Map<number, Midi | null>())
  const { keys: pressed, press, release } = usePresses<number>()

  const letGo = (pointerId: number) => {
    const key = pointers.current.get(pointerId) ?? null
    pointers.current.delete(pointerId)
    if (key === null) return
    release(pointerId)
    onRelease?.(key)
  }
  const letAllGo = useEffectEvent(() => {
    for (const pointerId of [...pointers.current.keys()]) letGo(pointerId)
  })
  useEffect(() => {
    const hidden = () => {
      if (document.visibilityState === 'hidden') letAllGo()
    }
    window.addEventListener('blur', letAllGo)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('blur', letAllGo)
      document.removeEventListener('visibilitychange', hidden)
      letAllGo()
    }
  }, [])

  const point = (pointerId: number, key: Midi | null) => {
    if (pointers.current.get(pointerId) === key) return
    letGo(pointerId)
    pointers.current.set(pointerId, key)
    if (key === null) return
    press(pointerId, key)
    onPress(key)
  }

  const tap = (key: Midi) => {
    press(TAPPED, key)
    release(TAPPED)
    onPress(key)
    onRelease?.(key)
  }

  return {
    pressed,
    isPointing: (pointerId: number) => pointers.current.has(pointerId),
    point,
    letGo,
    tap,
  }
}

export const isMainPress = (event: PointerEvent): boolean =>
  event.pointerType !== 'mouse' || event.button === 0
