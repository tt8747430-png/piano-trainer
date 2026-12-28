import { zoomOf } from '@piano/ui/lib'
import { useCanvasShift } from '@piano/ui/music'
import { useCallback, useLayoutEffect, useRef } from 'react'
import type { StaffId } from '@piano/music/notation'
import type { ScoreLayout } from '@piano/ui/score'
import { uprightScrollerOf } from './upright-scroller'

interface Held {
  readonly overlay: Element
  readonly staff: StaffId
  readonly zoom: number
  readonly top: number
}

export function useHeldStaff(layout: ScoreLayout) {
  const shift = useCanvasShift()
  const held = useRef<Held | null>(null)
  const topOf = (overlay: Element, staff: StaffId, zoom: number) =>
    overlay.getBoundingClientRect().top + (layout.staves[staff]?.top ?? 0) * zoom
  useLayoutEffect(() => {
    const now = held.current
    if (!now?.overlay.isConnected) return
    const moved = topOf(now.overlay, now.staff, now.zoom) - now.top
    if (Math.abs(moved) < 0.5) return
    if (shift) return shift(-moved)
    const scroller = uprightScrollerOf(now.overlay)
    if (scroller) scroller.scrollTop += moved
  })
  const hold = (handle: HTMLElement, staff: StaffId) => {
    const zoom = zoomOf(handle)
    const overlay = handle.offsetParent
    held.current = overlay ? { overlay, staff, zoom, top: topOf(overlay, staff, zoom) } : null
  }
  const release = useCallback(() => {
    held.current = null
  }, [])
  return { hold, release }
}
