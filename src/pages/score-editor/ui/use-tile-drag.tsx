import { useState, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { chooseNoteAt } from '@/widgets/score-sheet'
import { followPointer } from '@/shared/lib'

const SLIP = 8
const HOLD = 350

type Ghost = { x: number; y: number }

export function useTileDrag(face: ReactNode) {
  const [ghost, setGhost] = useState<Ghost | null>(null)
  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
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
    followPointer(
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
        window.clearTimeout(timer)
        window.removeEventListener('touchmove', keep)
        setGhost(null)
        if (!lifted || ended.type === 'pointercancel') return
        if (!chooseNoteAt(ended.clientX, ended.clientY)) return
        requestAnimationFrame(() => requestAnimationFrame(() => tile.click()))
      },
    )
  }
  const drawn =
    ghost === null
      ? null
      : createPortal(
          <span
            aria-hidden
            className="pointer-events-none fixed z-50 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-control bg-card text-2xl leading-none text-foreground shadow-[0_4px_12px_rgba(51,41,33,.18),0_0_0_0.5px_rgba(51,41,33,.12)] [&_svg:not([class*=size-])]:size-5"
            style={{ left: ghost.x, top: ghost.y }}
          >
            {face}
          </span>,
          document.body,
        )
  return { onPointerDown, ghost: drawn }
}
