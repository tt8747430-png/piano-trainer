import { useEffect, useEffectEvent, useLayoutEffect, useRef, type RefObject } from 'react'
import { cn, useScrollMotion } from '@/shared/lib'
import type { Tick } from '@/shared/lib/music'
import { useCanvasReveal } from '../canvas-reveal'
import type { ScoreLayout } from './layout'
import { followScroll, playheadSpan, playheadX } from './playhead-place'
import { MARK_CLASS } from './selection'
import { soundingHeads } from './sounding'

/** Whether a line is its sheet's first: nothing but the title and the credits above it. */
const firstLine = (line: Element): boolean =>
  line.parentElement?.querySelector('[data-slot="sheet-line"]') === line

/** The nearest box that scrolls the music up and down. */
function scrollerOf(element: Element): Element | null {
  for (let box = element.parentElement; box; box = box.parentElement)
    if (/auto|scroll/.test(getComputedStyle(box).overflowY)) return box
  return null
}

/**
 * The playhead (ADR 0096), the Player's and the editor's alike in every layout: one thin line across
 * the system at the time that sounds, from its highest staff's top line to its lowest's foot, the
 * same height wherever it stands. It stands at `tick`; while the music plays it follows `clock` every
 * frame, between the onsets. It moves by `left`, never a transform: a transform would make the pages
 * round it one picture, which Safari scales blurry when they are zoomed. The sheet follows it: its
 * line comes into sight as it comes onto it (on a page canvas, the canvas moves to it); a line wider
 * than its `scroller` scrolls to keep it in its middle half, and a page zoomed wider than the screen
 * moves to put it a quarter in once it passes three quarters. With `lights` (the Player's), the heads
 * sounding at it are drawn in their hand's colour (R35), as the keys light below.
 */
export function Playhead({
  layout,
  tick,
  clock,
  scroller,
  hidden = false,
  lights = false,
}: {
  layout: ScoreLayout
  /** Where it stands, in the layout's ticks: the notes awaited, where Play starts or stopped. */
  tick: Tick
  /**
   * Where the music is now, in the layout's ticks, read every frame while it plays: it moves with
   * it, waiting at the line's end once the music is past it; null (before the music starts), it
   * stays where it is.
   */
  clock?: (() => Tick | null) | null | undefined
  /** The line's own sideways scroller, where it is wider than the screen. */
  scroller?: RefObject<HTMLElement | null> | undefined
  /** Out of sight, the sheet still following it (the Player's, while its loop stands chosen). */
  hidden?: boolean
  /** The heads sounding at it lit in their hand's colour: the Player's, never the editor's. */
  lights?: boolean
}) {
  const line = useRef<HTMLDivElement>(null)
  const first = layout.measures[0]
  const last = layout.measures.at(-1)
  const start = first?.startTick ?? 0
  const end = last ? last.startTick + last.ticks : 0
  const moving = typeof clock === 'function'
  // The music on this line now; none before it starts, or gone round to an earlier line.
  const heard = useEffectEvent((): Tick | null => {
    const at = clock?.() ?? null
    return at === null || at < start ? null : Math.min(at, end)
  })
  const lit = useRef('')
  useLayoutEffect(() => {
    const element = line.current
    if (!element) return
    const score = element.parentElement?.querySelector(':scope > [data-slot="score"]')
    const light = (at: Tick) => {
      if (!score) return
      const ids = lights && !hidden ? soundingHeads(layout, at) : []
      const key = ids.join(' ')
      // An engraving drawn again (a note chosen) drops the marks: then they are put back.
      if (key === lit.current && (ids.length === 0 || score.querySelector('.note-sounding'))) return
      lit.current = key
      for (const head of score.querySelectorAll('.note-sounding'))
        head.classList.remove('note-sounding')
      for (const id of ids) score.querySelector(`[id="${id}"]`)?.classList.add('note-sounding')
    }
    const place = (at: Tick) => {
      element.style.left = `${playheadX(layout, at)}px`
      light(at)
    }
    place(heard() ?? tick)
    if (!moving) return
    let frame = requestAnimationFrame(function follow() {
      const at = heard()
      if (at !== null) place(at)
      frame = requestAnimationFrame(follow)
    })
    return () => cancelAnimationFrame(frame)
  }, [layout, tick, moving, lights, hidden])
  // Gone (another line now plays, or the Player closes), it leaves no head lit.
  useEffect(() => {
    const score = line.current?.parentElement?.querySelector(':scope > [data-slot="score"]')
    return () => {
      lit.current = ''
      for (const head of score?.querySelectorAll('.note-sounding') ?? [])
        head.classList.remove('note-sounding')
    }
  }, [])

  const reveal = useCanvasReveal()
  const motion = useScrollMotion()
  // Its line into sight as it comes onto it, as the Player's line playing always came; on the first
  // line, the score from its top, its title in sight above it.
  const bring = useEffectEvent(() => {
    const shown = line.current?.closest('[data-slot="sheet-line"]')
    if (!shown) return
    if (reveal) reveal(shown)
    else if (firstLine(shown)) scrollerOf(shown)?.scrollTo({ top: 0, behavior: motion })
    else shown.scrollIntoView({ block: 'nearest', behavior: motion })
  })
  useEffect(() => bring(), [])
  // Along a line wider than its scroller: kept in its middle half, a beat group at a time. Its x
  // counts from the engraving's box, which sits `offsetLeft` into the scroller.
  const x = playheadX(layout, tick)
  useEffect(() => {
    const view = scroller?.current
    const box = line.current?.parentElement
    if (!view || !box || view.scrollWidth <= view.clientWidth) return
    const left = followScroll(box.offsetLeft + x, {
      left: view.scrollLeft,
      width: view.clientWidth,
    })
    if (left !== null) view.scrollTo({ left, behavior: motion })
  }, [scroller, x, motion])
  // On a page canvas zoomed wider than the screen, the same along the line: past three quarters of
  // the screen with more of its line out of sight after it, the canvas brings it a quarter in, never
  // past the line's end; off the screen to its left (the pages moved by hand), back into sight.
  useEffect(() => {
    const element = line.current
    const canvas = element?.closest('[data-slot="page-canvas"]')
    const shown = element?.closest('[data-slot="sheet-line"]')
    if (!reveal || !element || !canvas || !shown) return
    const view = canvas.getBoundingClientRect()
    const box = element.getBoundingClientRect()
    const after = shown.getBoundingClientRect().right
    const quarter = view.width / 4
    if (box.left > view.right - quarter && after > view.right)
      reveal({
        left: box.left - quarter,
        right: Math.min(box.left + 3 * quarter, after),
        top: box.top,
        bottom: box.bottom,
      })
    else if (box.right < view.left) reveal(element)
  }, [reveal, x])

  return (
    <div
      ref={line}
      aria-hidden
      data-slot="playhead"
      className={cn(
        'pointer-events-none absolute z-0',
        MARK_CLASS.playhead,
        !moving && 'transition-[left] duration-200 ease-out motion-reduce:transition-none',
        hidden && 'invisible',
      )}
      style={playheadSpan(layout)}
    />
  )
}
