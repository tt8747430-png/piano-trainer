import { createContext, useState, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useFollowPointer } from '../../lib/use-follow-pointer'

type Drop = (x: number, y: number) => boolean

export const TileDrop = createContext<Drop | null>(null)

const SLIP = 8
const HOLD = 350

interface Ghost {
  x: number
  y: number
}

export function useTileDrag(face: ReactNode, drop: Drop | null) {
  const [ghost, setGhost] = useState<Ghost | null>(null)
  const follow = useFollowPointer()
  const onPointerDownCapture = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || ghost || !drop) return
    const tile = event.currentTarget
    const x = event.clientX
    const y = event.clientY
    const touch = event.pointerType === 'touch'
    let lifted = false
    let held = !touch
    const keep = (moved: TouchEvent) => moved.preventDefault()
    const timer = touch
      ? window.setTimeout(() => {
          held = true
          window.addEventListener('touchmove', keep, { passive: false })
        }, HOLD)
      : 0
    follow(
      event,
      (moved) => {
        if (!lifted && Math.hypot(moved.clientX - x, moved.clientY - y) < SLIP) return
        if (!held) {
          window.clearTimeout(timer)
          return
        }
        lifted = true
        setGhost({ x: moved.clientX, y: moved.clientY })
      },
      (ended) => {
        if (!lifted || ended.type === 'pointercancel') return
        if (!drop(ended.clientX, ended.clientY)) return
        requestAnimationFrame(() => requestAnimationFrame(() => tile.click()))
      },
      () => {
        window.clearTimeout(timer)
        window.removeEventListener('touchmove', keep)
        setGhost(null)
      },
    )
  }
  const drawn =
    ghost === null
      ? null
      : createPortal(
          <span
            aria-hidden
            className="pointer-events-none fixed z-layer flex h-13 w-max min-w-13 -translate-x-1/2 -translate-y-[calc(100%+--spacing(3))] items-center justify-center layer px-2 text-2xl leading-none whitespace-nowrap [&_svg:not([class*=size-],[class*=h-])]:size-5"
            style={{ left: ghost.x, top: ghost.y }}
          >
            {face}
          </span>,
          document.body,
        )
  return { onPointerDownCapture, ghost: drawn }
}
