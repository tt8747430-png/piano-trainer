import { use, useEffect, useRef } from 'react'
import { type Layer } from '@/entities/piece'
import type { Tick } from '@/shared/lib/music'
import { useCanvasReveal } from '@/shared/ui'
import {
  caretLine,
  marginOf,
  ScoreMark,
  turnedTo,
  type ScoreLayout,
  type Span,
} from '@/shared/ui/score'
import { CaretShown } from '../model/caret-shown'
import { staffOfLayer } from '../model/system-music'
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
  if (opening && box.top < foot && box.bottom > view.top) return
  if (box.top < view.top) scroller.scrollTop -= view.top - box.top + CLEAR
  else if (box.bottom > foot)
    scroller.scrollTop += Math.min(box.bottom - foot + CLEAR, box.top - view.top)
}

export function EditorCaret({
  layout,
  layer,
  tick,
  chords,
  shown,
}: {
  layout: ScoreLayout
  layer: Layer
  tick: Tick
  chords: Span
  shown: boolean
}) {
  const staff = staffOfLayer(layout.staves, layer)
  const onStaff = layer !== 'chords' && staff
  const box = caretLine(layout, tick, onStaff ? [staff.staff] : [], onStaff ? staff : chords)
  const reveal = useCanvasReveal()
  const place = useRef<HTMLSpanElement>(null)
  const drawn = use(CaretShown) && shown
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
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
      if (place.current) revealUpright(place.current, !placed.current)
      placed.current = true
    })
    return () => cancelAnimationFrame(frame)
  }, [box.top, box.height])
  return (
    <>
      <span
        ref={place}
        aria-hidden
        {...SLOT_HOOK.on('caret-place')}
        className="pointer-events-none invisible absolute w-px"
        style={{ left: box.left, top: box.top, height: box.height }}
      />
      {drawn ? <ScoreMark slot="caret" kind="line" box={box} /> : null}
    </>
  )
}
