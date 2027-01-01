import { useEffect, useEffectEvent, type RefObject } from 'react'
import { SLIDE_ROW_HOOK, SLOT_HOOK } from './dom-hooks'
import { closestOf, elementsIn } from './elements'
import { stepTick } from './haptics'
import { swallowClick } from './pointer-drag'

const TICK_REACH_PX = 26
const EDGE_PX = 48
const NEAR_PX = 6
const PAST_PX = 14
const STILL_PX = 10

interface Slide<Id> {
  readonly from: Id
  readonly on: boolean
  readonly before: ReadonlySet<Id>
  reached: Id
}

function scrollerOf(list: HTMLElement): Element {
  for (let at = list.parentElement; at; at = at.parentElement)
    if (at.scrollHeight > at.clientHeight && /auto|scroll/.test(getComputedStyle(at).overflowY))
      return at
  return document.scrollingElement ?? document.documentElement
}

function atTick(row: HTMLElement, x: number): boolean {
  const tick = row.querySelector(SLOT_HOOK.is('checkbox-picture'))
  if (!tick) return false
  const { left, right } = tick.getBoundingClientRect()
  return Math.abs(x - (left + right) / 2) <= TICK_REACH_PX
}

function speedAt(y: number, down: boolean, list: HTMLElement): number {
  const { left, right } = list.getBoundingClientRect()
  const onRow = (at: number) =>
    closestOf(
      document.elementFromPoint((left + right) / 2, at),
      SLIDE_ROW_HOOK.any,
      HTMLElement,
    ) !== null
  const way = down ? 1 : -1
  if (onRow(y + way * EDGE_PX)) return 0
  return way * (onRow(y) ? NEAR_PX : PAST_PX)
}

export function useSlideChoice<Id extends string>(
  list: RefObject<HTMLElement | null>,
  {
    on,
    ids,
    chosen,
    onChoose,
  }: {
    readonly on: boolean
    readonly ids: readonly Id[]
    readonly chosen: ReadonlySet<Id>
    readonly onChoose: (chosen: ReadonlySet<Id>) => void
  },
) {
  const idOf = useEffectEvent((row: Element | null | undefined): Id | undefined => {
    const said = SLIDE_ROW_HOOK.read(row)
    return ids.find((id) => id === said)
  })
  const start = useEffectEvent((id: Id | undefined): Slide<Id> | null =>
    id === undefined
      ? null
      : { from: id, on: !chosen.has(id), before: new Set(chosen), reached: id },
  )
  const held = useEffectEvent((): Slide<Id> | null => {
    const [only, more] = chosen
    return only === undefined || more !== undefined
      ? null
      : { from: only, on: true, before: new Set(), reached: only }
  })
  const reach = useEffectEvent((slide: Slide<Id>, id: Id) => {
    slide.reached = id
    const ends = [ids.indexOf(slide.from), ids.indexOf(id)]
    const next = new Set(slide.before)
    for (const each of ids.slice(Math.min(...ends), Math.max(...ends) + 1))
      if (slide.on) next.add(each)
      else next.delete(each)
    stepTick()
    onChoose(next)
  })

  useEffect(() => {
    const element = list.current
    if (!on || !element) return
    let slide = held()
    let moved = false
    let y = 0
    let origin: number | null = null
    let frame = 0
    const follow = () => {
      frame = 0
      if (!slide) return
      const rows = elementsIn(element, SLIDE_ROW_HOOK.any, HTMLElement)
      const row = rows.find((each) => each.getBoundingClientRect().bottom > y) ?? rows.at(-1)
      const id = idOf(row)
      if (id !== undefined && id !== slide.reached) {
        reach(slide, id)
      }
      const speed = speedAt(y, y > (origin ?? y), element)
      if (speed === 0) return
      scrollerOf(element).scrollBy({ top: speed, behavior: 'instant' })
      frame = requestAnimationFrame(follow)
    }
    const down = ({ target, button, clientX, clientY }: PointerEvent) => {
      moved = false
      origin = clientY
      const row = closestOf(
        target instanceof Element ? target : null,
        SLIDE_ROW_HOOK.any,
        HTMLElement,
      )
      const onTick = row !== null && element.contains(row) && atTick(row, clientX)
      slide = button === 0 && onTick ? start(idOf(row)) : null
    }
    const move = (event: PointerEvent) => {
      if (event.buttons === 0) slide = null
      y = event.clientY
      origin ??= y
      if (Math.abs(y - origin) > STILL_PX) moved = true
      if (slide && moved && frame === 0) frame = requestAnimationFrame(follow)
    }
    const end = () => {
      if (slide && moved) swallowClick()
      slide = null
    }
    const still = (event: TouchEvent) => {
      if (slide && event.cancelable) event.preventDefault()
    }
    element.addEventListener('touchmove', still, { passive: false })
    window.addEventListener('pointerdown', down, true)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    return () => {
      element.removeEventListener('touchmove', still)
      window.removeEventListener('pointerdown', down, true)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      cancelAnimationFrame(frame)
    }
  }, [list, on])
}
