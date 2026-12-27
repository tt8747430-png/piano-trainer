import { keyAt, PIANO_LAYOUT } from '../../lib/keyboard-layout'
import { usePresses } from '../../lib/use-presses'
import type { Swipe } from '../../lib/keyboard-choices'
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  type PointerEvent,
  type RefObject,
} from 'react'
import type { Midi } from '@piano/music'

const NO_POINTER = -1
const SWIPE_START = 10
const GLIDE = { kept: 0.94, least: 0.05 } as const

export function useKeyPointers({
  swipe,
  keys,
  scroller,
  onPress,
  onRelease,
}: {
  swipe: Swipe
  keys: RefObject<HTMLElement | null>
  scroller: RefObject<HTMLElement | null>
  onPress: (key: Midi) => void
  onRelease: (key: Midi) => void
}) {
  const pointers = useRef(new Map<number, Midi | null>())
  const presses = usePresses<number>()
  const { press, release } = presses
  const awaitingClick = useRef(new Map<number, Midi>())
  const tracks = useRef(new Map<number, { startX: number; x: number; at: number; speed: number }>())
  const swiping = useRef(new Set<number>())
  const glide = useRef(0)
  const stopGlide = () => cancelAnimationFrame(glide.current)
  useEffect(() => stopGlide, [])

  const moveTo = useCallback(
    (pointerId: number, key: Midi | null) => {
      const left = pointers.current.get(pointerId)
      pointers.current.set(pointerId, key)
      if (left != null && left !== key) onRelease(left)
      if (key === null) release(pointerId)
      else press(pointerId, key)
    },
    [press, release, onRelease],
  )

  const forget = (pointerId: number) => {
    const left = pointers.current.get(pointerId)
    if (!pointers.current.delete(pointerId)) return
    release(pointerId)
    if (left != null) onRelease(left)
  }

  const forgetAll = useEffectEvent(() => {
    for (const pointerId of [...pointers.current.keys()]) forget(pointerId)
  })
  useEffect(() => {
    const hidden = () => {
      if (document.visibilityState === 'hidden') forgetAll()
    }
    window.addEventListener('blur', forgetAll)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('blur', forgetAll)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [])

  const pointerDown = useCallback(
    (key: Midi, event: PointerEvent<HTMLElement>) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      stopGlide()
      tracks.current.set(event.pointerId, {
        startX: event.clientX,
        x: event.clientX,
        at: event.timeStamp,
        speed: 0,
      })
      awaitingClick.current.set(event.pointerId, key)
      moveTo(event.pointerId, key)
      onPress(key)
    },
    [onPress, moveTo],
  )

  const click = useCallback(
    (key: Midi, clickCount: number) => {
      if (clickCount !== 0) {
        for (const [pointerId, pressed] of awaitingClick.current) {
          if (pressed !== key) continue
          awaitingClick.current.delete(pointerId)
          return
        }
      }
      press(NO_POINTER, key)
      release(NO_POINTER)
      onPress(key)
      onRelease(key)
    },
    [onPress, onRelease, press, release],
  )

  const drag = (event: PointerEvent<HTMLElement>) => {
    const track = tracks.current.get(event.pointerId)
    const element = scroller.current
    if (!track || !element) return
    const moved = event.clientX - track.x
    const elapsed = Math.max(1, event.timeStamp - track.at)
    tracks.current.set(event.pointerId, {
      ...track,
      x: event.clientX,
      at: event.timeStamp,
      speed: moved / elapsed,
    })
    element.scrollTo({ left: element.scrollLeft - moved, behavior: 'instant' })
  }

  const glideFrom = (pointerId: number) => {
    const element = scroller.current
    let speed = tracks.current.get(pointerId)?.speed ?? 0
    if (!element || Math.abs(speed) < GLIDE.least) return
    let last = performance.now()
    const step = (now: number) => {
      element.scrollTo({ left: element.scrollLeft - speed * (now - last), behavior: 'instant' })
      last = now
      speed *= GLIDE.kept
      if (Math.abs(speed) >= GLIDE.least) glide.current = requestAnimationFrame(step)
    }
    glide.current = requestAnimationFrame(step)
  }

  const lift = (pointerId: number) => {
    if (swiping.current.delete(pointerId)) glideFrom(pointerId)
    tracks.current.delete(pointerId)
    forget(pointerId)
  }

  const group = {
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (swiping.current.has(event.pointerId)) {
        drag(event)
        return
      }
      if (!pointers.current.has(event.pointerId)) return
      const track = tracks.current.get(event.pointerId)
      if (
        swipe === 'scroll' &&
        event.pointerType !== 'mouse' &&
        track &&
        Math.abs(event.clientX - track.startX) >= SWIPE_START
      ) {
        swiping.current.add(event.pointerId)
        forget(event.pointerId)
        drag(event)
        return
      }
      if (event.pointerType === 'mouse' && event.buttons === 0) {
        forget(event.pointerId)
        return
      }
      const box = keys.current?.getBoundingClientRect()
      if (swipe === 'scroll' || !box) return
      const key = keyAt(
        PIANO_LAYOUT.keys,
        (event.clientX - box.left) / box.width,
        (event.clientY - box.top) / box.height,
      )
      if (key === pointers.current.get(event.pointerId)) return
      moveTo(event.pointerId, key)
      if (key !== null) onPress(key)
    },
    onPointerLeave(event: PointerEvent<HTMLElement>) {
      if (swiping.current.has(event.pointerId) || !pointers.current.has(event.pointerId)) return
      if (swipe === 'scroll') {
        forget(event.pointerId)
        return
      }
      moveTo(event.pointerId, null)
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => lift(event.pointerId),
    onPointerCancel(event: PointerEvent<HTMLElement>) {
      awaitingClick.current.delete(event.pointerId)
      lift(event.pointerId)
    },
    onClick() {
      if (pointers.current.size === 0) awaitingClick.current.clear()
    },
    onContextMenu() {
      awaitingClick.current.clear()
    },
  }

  return { pressed: presses.keys, pointerDown, click, group }
}
