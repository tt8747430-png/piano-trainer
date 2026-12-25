import { useEffect, useEffectEvent, useRef, type PointerEvent } from 'react'
import type { Midi } from '@/shared/lib/music'

export function usePointedKeys({
  keyAt,
  onPress,
  onRelease,
}: {
  keyAt: (x: number, y: number) => Midi | null
  onPress: ((key: Midi) => void) | undefined
  onRelease: ((key: Midi) => void) | undefined
}) {
  const pressed = useRef(new Map<number, Midi | null>())
  const letGo = (pointerId: number) => {
    const key = pressed.current.get(pointerId) ?? null
    pressed.current.delete(pointerId)
    if (key !== null) onRelease?.(key)
  }
  const letAllGo = useEffectEvent(() => {
    for (const pointerId of [...pressed.current.keys()]) letGo(pointerId)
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
    if (pressed.current.get(event.pointerId) === key) return
    letGo(event.pointerId)
    pressed.current.set(event.pointerId, key)
    if (key !== null) onPress?.(key)
  }
  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      pointTo(event)
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (pressed.current.has(event.pointerId)) pointTo(event)
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => letGo(event.pointerId),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => letGo(event.pointerId),
  }
}
