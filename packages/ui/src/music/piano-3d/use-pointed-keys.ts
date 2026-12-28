import { useEffect, useEffectEvent, useRef, type PointerEvent } from 'react'
import type { Midi } from '@piano/music'
import { usePresses } from '../../lib/use-presses'

export function usePointedKeys({
  keyAt,
  onPress,
  onRelease,
}: {
  keyAt: (x: number, y: number) => Midi | null
  onPress: (key: Midi) => void
  onRelease: ((key: Midi) => void) | undefined
}) {
  const pointers = useRef(new Map<number, Midi | null>())
  const presses = usePresses<number>()
  const letGo = (pointerId: number) => {
    const key = pointers.current.get(pointerId) ?? null
    pointers.current.delete(pointerId)
    if (key === null) return
    presses.release(pointerId)
    onRelease?.(key)
  }
  const letAllGo = useEffectEvent(() => {
    for (const pointerId of [...pointers.current.keys()]) letGo(pointerId)
  })
  useEffect(() => {
    window.addEventListener('blur', letAllGo)
    return () => {
      window.removeEventListener('blur', letAllGo)
      letAllGo()
    }
  }, [])
  const pointTo = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const key = keyAt(
      (event.clientX - box.left) / box.width,
      (event.clientY - box.top) / box.height,
    )
    if (pointers.current.get(event.pointerId) === key) return
    letGo(event.pointerId)
    pointers.current.set(event.pointerId, key)
    if (key === null) return
    presses.press(event.pointerId, key)
    onPress(key)
  }
  const handlers = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      pointTo(event)
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (pointers.current.has(event.pointerId)) pointTo(event)
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => letGo(event.pointerId),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => letGo(event.pointerId),
  }
  return { pressed: presses.keys, handlers }
}
