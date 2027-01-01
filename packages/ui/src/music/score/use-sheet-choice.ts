import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import { closestOf } from '../../lib/elements'
import { impact } from '../../lib/haptics'
import { escapeCallsOff, swallowClick, zoomOf } from '../../lib/pointer-drag'
import { CHOOSE_AT_HOOK } from '../../lib/dom-hooks'

const HOLD_MS = 450
const STILL_PX = 8

export interface SheetPoint {
  readonly x: number
  readonly y: number
}

export interface SheetChoice {
  readonly at: (bar: number, point: SheetPoint | null, extend: boolean, held: boolean) => void
  readonly reach: (bar: number) => void
  readonly twice?: ((bar: number) => void) | undefined
  readonly copy?: ((bar: number, point: SheetPoint) => boolean) | undefined
  readonly grab?: ((bar: number, point: SheetPoint) => boolean) | undefined
  readonly pull?: ((dy: number) => void) | undefined
  readonly stretch?: ((dx: number) => void) | undefined
  readonly callOff?: (() => void) | undefined
}

function barAt(x: number, y: number): number | null {
  const bar = closestOf(document.elementFromPoint(x, y), CHOOSE_AT_HOOK.any, HTMLElement)
  const at = CHOOSE_AT_HOOK.read(bar)
  return at === null ? null : Number(at)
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
  const ignoreEscape = useRef<(() => void) | null>(null)
  const end = (swallows = false) => {
    if (press.current) window.clearTimeout(press.current.timer)
    press.current = null
    ignoreEscape.current?.()
    if (choosing.current === null) return
    choosing.current = null
    document.removeEventListener('touchmove', hold)
    if (swallows) unswallow.current = swallowClick()
  }
  useEffect(
    () => () => {
      end()
      unswallow.current?.()
    },
    [],
  )

  return (bar: number, origin: SheetPoint) => ({
    ...CHOOSE_AT_HOOK.on(bar),
    onClick(event: MouseEvent<HTMLElement>) {
      const point =
        event.detail === 0
          ? null
          : pointIn(event.currentTarget, origin, event.clientX, event.clientY)
      if (event.altKey && point && latest.current.copy?.(bar, point)) return
      latest.current.at(bar, point, event.shiftKey, false)
    },
    onDoubleClick(event: MouseEvent<HTMLElement>) {
      if (!event.shiftKey && !event.altKey) latest.current.twice?.(bar)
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
        impact()
        reached.current = bar
        latest.current.at(bar, pointIn(element, origin, x, y), false, true)
      }, HOLD_MS)
      press.current = { id, x, y, timer }
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (mouse.current && event.buttons === 0) {
        mouse.current = null
        end()
        return
      }
      const pressed = mouse.current
      if (pressed?.id === event.pointerId) {
        if (pressed.mode === 'pending') {
          if (Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) <= STILL_PX) return
          const grabbed = latest.current.grab?.(pressed.bar, pressed.point) ?? false
          choosing.current = event.pointerId
          if (grabbed) {
            event.currentTarget.setPointerCapture(event.pointerId)
            ignoreEscape.current = escapeCallsOff(event.currentTarget, event.pointerId)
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
      end(true)
    },
    onPointerCancel() {
      if (mouse.current?.mode === 'pitch' || mouse.current?.mode === 'rhythm')
        latest.current.callOff?.()
      mouse.current = null
      end()
    },
  })
}
