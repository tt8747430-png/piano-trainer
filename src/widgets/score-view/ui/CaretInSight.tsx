import { useCanvasReveal } from '@piano/ui/music'
import { useEffect, useEffectEvent, useRef } from 'react'
import { marginOf, turnedTo, type MarkBox } from '@piano/ui/score'
import { uprightScrollerOf } from '../model/upright-scroller'
import { closestOf, SLOT_HOOK } from '@piano/ui/lib'

const CLEAR = 16
const AHEAD = 1 / 8

function revealUpright(band: HTMLElement, opening: boolean) {
  const scroller = uprightScrollerOf(band)
  if (!scroller) return
  const box = band.getBoundingClientRect()
  const view = scroller.getBoundingClientRect()
  const foot =
    view.bottom - (Number.parseFloat(getComputedStyle(scroller).scrollPaddingBottom) || 0)
  const middle = box.top + box.height / 2
  if (opening && middle < foot && middle > view.top) return
  if (box.top < view.top) scroller.scrollTop -= view.top - box.top + CLEAR
  else if (box.bottom > foot)
    scroller.scrollTop += Math.min(box.bottom - foot + CLEAR, box.top - view.top)
}

export function CaretInSight({ box, left = false }: { box: MarkBox; left?: boolean }) {
  const reveal = useCanvasReveal()
  const place = useRef<HTMLSpanElement>(null)
  const isLeft = useEffectEvent(() => left)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (isLeft()) return
      const mark = place.current
      const system = closestOf(mark, SLOT_HOOK.is('sheet-system'), HTMLElement)
      const canvas = closestOf(mark, SLOT_HOOK.is('page-canvas'), HTMLElement)
      if (!reveal || !mark || !system || !canvas) return
      const turned = turnedTo(
        mark.getBoundingClientRect(),
        canvas.getBoundingClientRect(),
        system.getBoundingClientRect(),
        { margin: marginOf(system), ahead: AHEAD },
      )
      if (turned) reveal(turned)
      reveal(mark)
    })
    return () => cancelAnimationFrame(frame)
  }, [reveal, box.left, box.top, box.height])
  const placed = useRef(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (place.current && !isLeft()) revealUpright(place.current, !placed.current)
      placed.current = true
    })
    return () => cancelAnimationFrame(frame)
  }, [box.top, box.height])
  return (
    <span
      ref={place}
      aria-hidden
      {...SLOT_HOOK.on('caret-place')}
      className="pointer-events-none invisible absolute w-px"
      style={{ left: box.left, top: box.top, height: box.height }}
    />
  )
}
