import { useEffect, useEffectEvent, useLayoutEffect, useRef, type RefObject } from 'react'
import { SLOT_HOOK } from '../lib/dom-hooks'
import { callOffPress } from '../lib/pointer-drag'

export interface PinchedSize {
  readonly size: number
  readonly sizes: readonly number[]
  readonly onSize: (size: number) => void
}

interface Pinch {
  readonly apart: number
  readonly middle: number
  readonly through: number
  ratio: number
}

const LEAST_APART = 24

const nearest = (sizes: readonly number[], size: number): number =>
  sizes.reduce((best, each) => (Math.abs(each - size) < Math.abs(best - size) ? each : best))

function musicIn(view: HTMLElement) {
  const systems = [...view.querySelectorAll(SLOT_HOOK.is('sheet-system'))]
  const first = systems[0]?.getBoundingClientRect()
  const last = systems.at(-1)?.getBoundingClientRect()
  return first && last ? { top: first.top, height: last.bottom - first.top } : null
}

export function usePinchSize(
  view: RefObject<HTMLElement | null>,
  paper: RefObject<HTMLElement | null>,
  pinched: PinchedSize | undefined,
) {
  const pinch = useRef<Pinch | null>(null)
  const pressed = useRef<PointerEvent[]>([])
  const keep = useRef<Pick<Pinch, 'middle' | 'through'> | null>(null)
  const size = pinched?.size

  const start = useEffectEvent((event: TouchEvent) => {
    const [one, two] = event.touches
    const scroller = view.current
    const sheet = paper.current
    if (!one || !two || event.touches.length !== 2 || !scroller || !sheet) return
    event.preventDefault()
    for (const { target, pointerId, isPrimary } of pressed.current)
      if (target) callOffPress(target, pointerId, isPrimary)
    pressed.current = []
    const middle = (one.clientY + two.clientY) / 2
    const box = sheet.getBoundingClientRect()
    const music = musicIn(scroller)
    pinch.current = {
      apart: Math.max(
        LEAST_APART,
        Math.hypot(one.clientX - two.clientX, one.clientY - two.clientY),
      ),
      middle: middle - scroller.getBoundingClientRect().top,
      through: music ? (middle - music.top) / music.height : 0,
      ratio: 1,
    }
    sheet.style.setProperty(
      'transform-origin',
      `${(one.clientX + two.clientX) / 2 - box.left}px ${middle - box.top}px`,
    )
  })

  const move = useEffectEvent((event: TouchEvent) => {
    const [one, two] = event.touches
    if (!pinch.current || !pinched || !one || !two || !paper.current) return
    event.preventDefault()
    const apart = Math.hypot(one.clientX - two.clientX, one.clientY - two.clientY)
    const least = Math.min(...pinched.sizes) / pinched.size
    const most = Math.max(...pinched.sizes) / pinched.size
    pinch.current.ratio = Math.min(most, Math.max(least, apart / pinch.current.apart))
    paper.current.style.setProperty('transform', `scale(${pinch.current.ratio})`)
  })

  const end = useEffectEvent(() => {
    const done = pinch.current
    if (!done) return
    pinch.current = null
    paper.current?.style.removeProperty('transform')
    paper.current?.style.removeProperty('transform-origin')
    if (!pinched) return
    const next = nearest(pinched.sizes, pinched.size * done.ratio)
    if (next === pinched.size) return
    keep.current = done
    pinched.onSize(next)
  })

  const on = pinched !== undefined
  useEffect(() => {
    const scroller = view.current
    if (!on || !scroller) return
    const press = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') return
      pressed.current = event.isPrimary ? [event] : [...pressed.current, event]
    }
    const began = (event: TouchEvent) => start(event)
    const moved = (event: TouchEvent) => move(event)
    const ended = () => end()
    scroller.addEventListener('pointerdown', press, true)
    scroller.addEventListener('touchstart', began, { passive: false })
    scroller.addEventListener('touchmove', moved, { passive: false })
    scroller.addEventListener('touchend', ended)
    scroller.addEventListener('touchcancel', ended)
    return () => {
      scroller.removeEventListener('pointerdown', press, true)
      scroller.removeEventListener('touchstart', began)
      scroller.removeEventListener('touchmove', moved)
      scroller.removeEventListener('touchend', ended)
      scroller.removeEventListener('touchcancel', ended)
    }
  }, [view, on])

  useLayoutEffect(() => {
    const kept = keep.current
    const scroller = view.current
    keep.current = null
    const music = kept && scroller ? musicIn(scroller) : null
    if (!kept || !scroller || !music) return
    const at = music.top + music.height * kept.through - scroller.getBoundingClientRect().top
    scroller.scrollBy({ top: at - kept.middle, behavior: 'instant' })
  }, [view, size])
}
