import {
  useCallback,
  useRef,
  useState,
  type PointerEvent,
  type TouchEvent,
  type WheelEvent,
} from 'react'
import { GRIP_HOOK } from '@piano/ui/lib'

const READ_DISTANCE = 24

const onGrip = (target: EventTarget) =>
  target instanceof Element && target.closest(GRIP_HOOK.any) !== null

export function useHiddenWhileReading() {
  const [shown, setShown] = useState(true)
  const from = useRef<{ x: number; y: number } | null>(null)
  const wheeled = useRef(0)
  const read = useCallback((x: number, y: number) => {
    const start = from.current
    if (start && Math.hypot(x - start.x, y - start.y) > READ_DISTANCE) {
      from.current = null
      setShown(false)
    }
  }, [])
  const show = useCallback(() => {
    wheeled.current = 0
    setShown(true)
  }, [])
  const reading = {
    onPointerDown: (event: PointerEvent) => {
      from.current =
        event.pointerType === 'touch' || onGrip(event.target)
          ? null
          : { x: event.clientX, y: event.clientY }
    },
    onPointerMove: (event: PointerEvent) => {
      if (event.buttons !== 0 && !event.defaultPrevented) read(event.clientX, event.clientY)
    },
    onTouchStart: (event: TouchEvent) => {
      const touch = event.touches[0]
      if (event.touches.length > 1) setShown(false)
      from.current = touch && !onGrip(event.target) ? { x: touch.clientX, y: touch.clientY } : null
    },
    onTouchMove: (event: TouchEvent) => {
      const touch = event.touches[0]
      if (touch && !event.defaultPrevented) read(touch.clientX, touch.clientY)
    },
    onWheel: (event: WheelEvent) => {
      wheeled.current += Math.abs(event.deltaX) + Math.abs(event.deltaY)
      if (wheeled.current > READ_DISTANCE) setShown(false)
    },
  }
  return { shown, setShown, show, reading }
}
