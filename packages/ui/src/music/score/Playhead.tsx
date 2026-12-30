import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react'
import { cn } from '../../lib/cn'
import { SLOT_HOOK } from '../../lib/dom-hooks'
import { keepInSight, scrollerOf } from '../../lib/keep-in-sight'
import { useScrollMotion } from '../../lib/use-scroll-motion'
import type { Tick } from '@piano/music'
import { useCanvasReveal, useFollowPlayhead } from '../canvas-reveal'
import type { ScoreLayout } from './layout'
import { usePageTurn } from '../page-turn'
import { marginOf, playheadSpan, playheadX, turnedTo } from './playhead-place'
import { soundingHeads } from './sounding'

const firstSystem = (line: Element): boolean =>
  line.parentElement?.querySelector(SLOT_HOOK.is('sheet-system')) === line

const fitsUnderTitle = (line: Element, box: Element): boolean =>
  line.getBoundingClientRect().bottom - box.getBoundingClientRect().top + box.scrollTop <=
  box.clientHeight

const AHEAD = 1 / 4

export interface ScorePlayhead {
  readonly tick: Tick
  readonly clock?: (() => Tick | null) | null | undefined
  readonly hidden?: boolean
  readonly lights?: boolean
  readonly playing?: boolean
  readonly recording?: boolean
  readonly nextLine?: (() => HTMLElement | null) | undefined
}

export function Playhead({
  layout,
  tick,
  clock,
  hidden = false,
  lights = false,
  playing = false,
  recording = false,
  nextLine,
}: ScorePlayhead & { layout: ScoreLayout }) {
  const line = useRef<HTMLDivElement>(null)
  const first = layout.measures[0]
  const last = layout.measures.at(-1)
  const start = first?.startTick ?? 0
  const end = last ? last.startTick + last.ticks : 0
  const moving = typeof clock === 'function'
  const heard = useEffectEvent((): Tick | null => {
    const at = clock?.() ?? null
    return at === null || at < start ? null : Math.min(at, end)
  })
  const lit = useRef('')
  const litHeads = useRef<readonly Element[]>([])
  useLayoutEffect(() => {
    const element = line.current
    if (!element) return
    const score = element.parentElement?.querySelector(`:scope > ${SLOT_HOOK.is('score')}`)
    const light = (at: Tick) => {
      if (!score) return
      const ids = lights && !hidden ? soundingHeads(layout, at) : []
      const key = ids.join(' ')
      const stillLit = litHeads.current.every(
        (head) => head.isConnected && head.classList.contains('note-sounding'),
      )
      if (key === lit.current && stillLit) return
      lit.current = key
      for (const head of litHeads.current) head.classList.remove('note-sounding')
      litHeads.current = ids.flatMap((id) => score.querySelector(`[id="${id}"]`) ?? [])
      for (const head of litHeads.current) head.classList.add('note-sounding')
    }
    const place = (at: Tick) => {
      element.style.translate = `${playheadX(layout, at)}px 0`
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
  useEffect(() => {
    const score = line.current?.parentElement?.querySelector(`:scope > ${SLOT_HOOK.is('score')}`)
    return () => {
      lit.current = ''
      for (const head of score?.querySelectorAll('.note-sounding') ?? [])
        head.classList.remove('note-sounding')
      litHeads.current = []
    }
  }, [])

  const reveal = useCanvasReveal()
  const follow = useFollowPlayhead()
  const motion = useScrollMotion()
  const turner = usePageTurn()
  const bring = useEffectEvent(() => {
    if (!follow) return
    const shown = line.current?.closest(SLOT_HOOK.is('sheet-system'))
    if (!shown) return
    if (playing && shown instanceof HTMLElement && turner?.open(shown)) return
    const box = scrollerOf(shown)
    if (reveal) reveal(shown)
    else if (box && firstSystem(shown) && fitsUnderTitle(shown, box))
      box.scrollTo({ top: 0, behavior: motion })
    else {
      const tall = box !== null && shown.clientHeight > box.clientHeight
      shown.scrollIntoView({ block: tall ? 'end' : 'nearest', behavior: motion })
    }
  })
  useEffect(() => {
    bring()
    const shown = line.current?.closest(SLOT_HOOK.is('sheet-system'))
    return shown ? keepInSight(shown, () => bring()) : undefined
  }, [])
  const lookAhead = useEffectEvent(() => {
    const shown = line.current?.closest(SLOT_HOOK.is('sheet-system'))
    const next = nextLine?.()
    if (follow && shown instanceof HTMLElement && next) turner?.prepare(shown, next)
  })
  useEffect(() => {
    if (playing) lookAhead()
    else turner?.clear()
  }, [playing, turner])
  const x = playheadX(layout, tick)
  const width = last ? last.x + last.width : 0
  useEffect(() => {
    if (playing && width > 0) turner?.pass(x / width)
  }, [playing, turner, x, width])
  useEffect(() => {
    const element = line.current
    const canvas = element?.closest(SLOT_HOOK.is('page-canvas'))
    const shown = element?.closest(SLOT_HOOK.is('sheet-system'))
    if (!follow || !reveal || !element || !canvas || !shown) return
    const turned = turnedTo(
      element.getBoundingClientRect(),
      canvas.getBoundingClientRect(),
      shown.getBoundingClientRect(),
      { margin: marginOf(shown), ahead: AHEAD },
    )
    if (turned) reveal(turned)
  }, [follow, reveal, x])

  return (
    <div
      ref={line}
      aria-hidden
      data-slot="playhead"
      className={cn(
        'pointer-events-none absolute left-0 w-0.75 rounded-full forced-color-adjust-none',
        !moving && 'transition-[translate] duration-quick ease-out motion-reduce:transition-none',
        recording ? 'bg-destructive' : 'bg-play-lip',
        hidden && 'invisible',
      )}
      style={playheadSpan(layout)}
    />
  )
}
