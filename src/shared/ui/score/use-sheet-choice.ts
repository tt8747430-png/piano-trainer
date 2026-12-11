import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'

export const HOLD_MS = 450
const STILL_PX = 8

export interface SheetPoint {
  readonly x: number
  readonly y: number
}

export interface SheetChoice {
  readonly at: (bar: number, point: SheetPoint | null, extend: boolean, held: boolean) => void
  readonly reach: (bar: number) => void
  readonly copy?: ((bar: number, point: SheetPoint) => boolean) | undefined
  readonly grab?: ((bar: number, point: SheetPoint) => boolean) | undefined
  readonly pull?: ((dy: number) => void) | undefined
  readonly stretch?: ((dx: number) => void) | undefined
}

function barAt(x: number, y: number): number | null {
  const bar = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-choose-at]')
  const at = bar?.dataset.chooseAt
  return at === undefined ? null : Number(at)
}

function zoomOf(element: HTMLElement): number {
  const box = element.getBoundingClientRect()
  const laid = element.offsetWidth
  return laid > 0 && box.width > 0 ? box.width / laid : 1
}

function pointIn(element: HTMLElement, origin: SheetPoint, x: number, y: number): SheetPoint {
  const box = element.getBoundingClientRect()
  const zoom = zoomOf(element)
  return { x: origin.x + (x - box.left) / zoom, y: origin.y + (y - box.top) / zoom }
}

interface MousePress {
  readonly id: number
  readonly x: number
  readonly y: number
  readonly bar: number
  readonly point: SheetPoint
  readonly zoom: number
  readonly mode: 'pending' | 'pitch' | 'rhythm' | 'range'
}

const hold = (event: TouchEvent) => event.preventDefault()

export function useSheetChoice(choice: SheetChoice) {
  const press = useRef<{ id: number; x: number; y: number; timer: number } | null>(null)
  const choosing = useRef<number | null>(null)
  const reached = useRef<number | null>(null)
  const mouse = useRef<MousePress | null>(null)
  const latest = useRef(choice)
  useEffect(() => {
    latest.current = choice
  })

  const unswallow = useRef<(() => void) | null>(null)
  const end = () => {
    if (press.current) window.clearTimeout(press.current.timer)
    press.current = null
    if (choosing.current === null) return
    choosing.current = null
    document.removeEventListener('touchmove', hold)
    const swallow = (click: globalThis.MouseEvent) => {
      click.stopPropagation()
      click.preventDefault()
    }
    window.addEventListener('click', swallow, { capture: true, once: true })
    const release = () => {
      window.removeEventListener('click', swallow, { capture: true })
      unswallow.current = null
    }
    unswallow.current = release
    window.setTimeout(release, 0)
  }
  useEffect(
    () => () => {
      end()
      unswallow.current?.()
    },
    [],
  )

  return (bar: number, origin: SheetPoint) => ({
    'data-choose-at': bar,
    onClick(event: MouseEvent<HTMLElement>) {
      const point =
        event.detail === 0
          ? null
          : pointIn(event.currentTarget, origin, event.clientX, event.clientY)
      if (event.altKey && point && latest.current.copy?.(bar, point)) return
      latest.current.at(bar, point, event.shiftKey, false)
    },
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.pointerType === 'mouse') {
        mouse.current =
          event.button === 0 && !event.shiftKey && event.detail < 2
            ? {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                bar,
                point: pointIn(event.currentTarget, origin, event.clientX, event.clientY),
                zoom: zoomOf(event.currentTarget),
                mode: 'pending',
              }
            : null
        return
      }
      end()
      const { pointerId: id, clientX: x, clientY: y } = event
      const element = event.currentTarget
      const timer = window.setTimeout(() => {
        press.current = null
        choosing.current = id
        document.addEventListener('touchmove', hold, { passive: false })
        navigator.vibrate?.(10)
        reached.current = bar
        latest.current.at(bar, pointIn(element, origin, x, y), false, true)
      }, HOLD_MS)
      press.current = { id, x, y, timer }
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const pressed = mouse.current
      if (pressed?.id === event.pointerId) {
        if (pressed.mode === 'pending') {
          if (Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) <= STILL_PX) return
          const grabbed = latest.current.grab?.(pressed.bar, pressed.point) ?? false
          choosing.current = event.pointerId
          if (grabbed) {
            event.currentTarget.setPointerCapture(event.pointerId)
            const sideways =
              latest.current.stretch !== undefined &&
              Math.abs(event.clientX - pressed.x) > Math.abs(event.clientY - pressed.y)
            mouse.current = { ...pressed, mode: sideways ? 'rhythm' : 'pitch' }
          } else {
            mouse.current = { ...pressed, mode: 'range' }
            reached.current = pressed.bar
            latest.current.at(pressed.bar, pressed.point, false, true)
          }
        }
        event.preventDefault()
        if (mouse.current?.mode === 'pitch') {
          latest.current.pull?.((event.clientY - pressed.y) / pressed.zoom)
          return
        }
        if (mouse.current?.mode === 'rhythm') {
          latest.current.stretch?.((event.clientX - pressed.x) / pressed.zoom)
          return
        }
        const under = barAt(event.clientX, event.clientY)
        if (under === null || under === reached.current) return
        reached.current = under
        latest.current.reach(under)
        return
      }
      const held = press.current
      if (held?.id === event.pointerId) {
        if (Math.hypot(event.clientX - held.x, event.clientY - held.y) > STILL_PX) end()
        return
      }
      if (choosing.current !== event.pointerId) return
      event.preventDefault()
      const under = barAt(event.clientX, event.clientY)
      if (under === null || under === reached.current) return
      reached.current = under
      latest.current.reach(under)
    },
    onPointerUp() {
      mouse.current = null
      end()
    },
    onPointerCancel() {
      mouse.current = null
      end()
    },
  })
}
