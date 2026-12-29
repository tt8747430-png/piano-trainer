import { useRef, type CSSProperties, type PointerEvent } from 'react'
import { followPointer } from './lib/follow-pointer'
import { useWindowSize } from './lib/use-window-size'
import type { PanelWindow } from './rail-panel'

const EDGE = 8
const FOOT = EDGE * 3
const HEADER = 56
const SHOWN = { width: 120, height: HEADER + FOOT + 2 } as const

const insideWindow = (
  at: PanelWindow['at'],
  { width, height }: { width: number; height: number },
): PanelWindow['at'] => ({
  right: Math.max(EDGE, Math.min(width - SHOWN.width, at.right)),
  top: Math.max(EDGE, Math.min(height - SHOWN.height, at.top)),
})

export function useFloatingPanel(win: PanelWindow | null): {
  style: CSSProperties | undefined
  drag: (event: PointerEvent<HTMLElement>) => void
} {
  const size = useWindowSize()
  const at = win?.mode === 'float' ? insideWindow(win.at, size) : null
  const moving = useRef(false)
  const drag = (event: PointerEvent<HTMLElement>) => {
    if (!win || !at || event.button !== 0 || moving.current) return
    if (event.target instanceof Element && event.target.closest('button')) return
    event.preventDefault()
    const x = event.clientX
    const y = event.clientY
    moving.current = true
    followPointer(
      event,
      (moved) =>
        win.onMove(
          insideWindow(
            { right: at.right - (moved.clientX - x), top: at.top + (moved.clientY - y) },
            size,
          ),
        ),
      () => {
        moving.current = false
      },
    )
  }
  return {
    style: at ? { ...at, maxHeight: `calc(100dvh - ${at.top + FOOT}px)` } : undefined,
    drag,
  }
}
