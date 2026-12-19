import { use, useEffect, useRef } from 'react'
import { type Layer } from '@/entities/piece'
import type { Tick } from '@/shared/lib/music'
import { caretLine, ScoreMark, type ScoreLayout, type Span } from '@/shared/ui/score'
import { CaretShown } from '../model/caret-shown'
import { staffOfLayer } from '../model/system-music'
import { closestOf, SLOT_HOOK } from '@/shared/lib'

const CLEAR = 16

function scrollerOf(element: HTMLElement): HTMLElement | null {
  const line = element.closest(SLOT_HOOK.is('sheet-system'))
  for (let box = line?.parentElement; box; box = box.parentElement) {
    const { overflowY } = getComputedStyle(box)
    if ((overflowY === 'auto' || overflowY === 'scroll') && box.scrollHeight > box.clientHeight)
      return box
  }
  return null
}

function revealUpright(band: HTMLElement, opening: boolean) {
  const scroller = scrollerOf(band)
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
}: {
  layout: ScoreLayout
  layer: Layer
  tick: Tick
  chords: Span
}) {
  const staff = staffOfLayer(layout.staves, layer)
  const onStaff = layer !== 'chords' && staff
  const box = caretLine(layout, tick, onStaff ? [staff.staff] : [], onStaff ? staff : chords)
  const { left } = box
  const caret = useRef<HTMLDivElement>(null)
  const drawn = use(CaretShown)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const line = closestOf(caret.current, SLOT_HOOK.is('sheet-system'), HTMLElement)
      if (!line) return
      const margin = line.clientWidth / 4
      if (
        left < line.scrollLeft + margin / 2 ||
        left > line.scrollLeft + line.clientWidth - margin / 2
      )
        line.scrollLeft = Math.max(0, left - margin)
    })
    return () => cancelAnimationFrame(frame)
  }, [left])
  const shown = useRef(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (caret.current) revealUpright(caret.current, !shown.current)
      shown.current = true
    })
    return () => cancelAnimationFrame(frame)
  }, [box.top, box.height])
  return drawn ? <ScoreMark ref={caret} slot="caret" kind="line" box={box} /> : null
}
