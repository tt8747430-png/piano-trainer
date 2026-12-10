import { useEffect, useEffectEvent, type RefObject } from 'react'
import { doneTick } from './haptics'

const TAP_MS = 300
const STILL_PX = 10

export type FingerTap = 2 | 3

type Touchdown = {
  readonly at: number
  readonly fingers: number
  readonly starts: ReadonlyMap<number, { readonly x: number; readonly y: number }>
  readonly moved: boolean
}

export function fingerTap(down: Touchdown, now: number): FingerTap | null {
  if (down.moved || now - down.at > TAP_MS) return null
  return down.fingers === 2 || down.fingers === 3 ? down.fingers : null
}

export function useFingerTaps(
  ref: RefObject<HTMLElement | null>,
  onTap: (fingers: FingerTap) => void,
) {
  const tapped = useEffectEvent(onTap)
  useEffect(() => {
    let down: Touchdown | null = null
    const start = (event: TouchEvent) => {
      const on = ref.current
      if (!down && !(on && event.target instanceof Node && on.contains(event.target))) return
      const starts = new Map(down?.starts ?? [])
      for (const touch of event.changedTouches)
        starts.set(touch.identifier, { x: touch.clientX, y: touch.clientY })
      down = {
        at: down?.at ?? event.timeStamp,
        fingers: Math.max(down?.fingers ?? 0, event.touches.length),
        starts,
        moved: down?.moved ?? false,
      }
    }
    const move = (event: TouchEvent) => {
      if (!down || down.moved) return
      const far = [...event.changedTouches].some((touch) => {
        const from = down?.starts.get(touch.identifier)
        return from ? Math.hypot(touch.clientX - from.x, touch.clientY - from.y) > STILL_PX : false
      })
      if (far) down = { ...down, moved: true }
    }
    const end = (event: TouchEvent) => {
      if (!down || event.touches.length > 0) return
      const tap = fingerTap(down, event.timeStamp)
      down = null
      if (tap) {
        doneTick()
        tapped(tap)
      }
    }
    const cancel = () => {
      down = null
    }
    document.addEventListener('touchstart', start, { passive: true })
    document.addEventListener('touchmove', move, { passive: true })
    document.addEventListener('touchend', end)
    document.addEventListener('touchcancel', cancel)
    return () => {
      document.removeEventListener('touchstart', start)
      document.removeEventListener('touchmove', move)
      document.removeEventListener('touchend', end)
      document.removeEventListener('touchcancel', cancel)
    }
  }, [ref])
}
