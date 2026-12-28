import {
  keepCentre,
  onWhiteEdge,
  scrollToCentre,
  scrollToReveal,
  scrollToShow,
  type ScrollMetrics,
} from './keyboard-view'
import { PIANO_LAYOUT, spanOf, type KeySpan } from '../../lib/keyboard-layout'
import { useScrollMotion } from '../../lib/use-scroll-motion'
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import type { KeyRange } from '@piano/music'
import { metricsOf, scrollStore } from './scroll-store'

export function useKeyboardScroll(
  scroller: RefObject<HTMLElement | null>,
  span: KeySpan,
  shows: KeyRange | undefined,
  white: string,
) {
  const motion = useScrollMotion()
  const opened = useRef(false)
  const metrics = useMemo(() => scrollStore(scroller), [scroller])
  const settled = useRef<ScrollMetrics | null>(null)
  const keepKeys = useEffectEvent((element: HTMLElement) => {
    const before = settled.current
    const now = metrics.read()
    settled.current = now
    if (!before || before.scrollWidth === 0 || before.clientWidth === now.clientWidth) return
    const kept = { ...now, scrollLeft: keepCentre(before, now) }
    const left = shows ? scrollToReveal(kept, spanOf(PIANO_LAYOUT.keys, shows)) : null
    element.scrollTo({ left: left ?? kept.scrollLeft, behavior: 'instant' })
  })
  useEffect(() => {
    const element = scroller.current
    if (!element) return
    const unsubscribe = metrics.subscribe(() => keepKeys(element))
    settled.current = metrics.read()
    return unsubscribe
  }, [scroller, metrics])
  const centreOnRange = useEffectEvent((element: HTMLElement) => {
    const now = { ...metricsOf(element), scrollLeft: 0 }
    const behavior = opened.current ? motion : 'instant'
    opened.current = true
    if (now.scrollWidth <= now.clientWidth) return
    const fits = ((span.right - span.left) / 100) * now.scrollWidth <= now.clientWidth + 1
    if (shows && !fits) {
      const left = onWhiteEdge(now, scrollToShow(now, spanOf(PIANO_LAYOUT.keys, shows)))
      element.scrollTo({ left, behavior })
      return
    }
    const centre = scrollToCentre(now, (span.left + span.right) / 200)
    const shown = shows
      ? scrollToReveal({ ...now, scrollLeft: centre }, spanOf(PIANO_LAYOUT.keys, shows))
      : null
    element.scrollTo({ left: shown ?? centre, behavior })
  })

  useLayoutEffect(() => {
    const element = scroller.current
    if (element) centreOnRange(element)
  }, [scroller])

  const spanLeft = span.left
  const spanRight = span.right
  const keptSpan = useRef({ left: spanLeft, right: spanRight })
  useLayoutEffect(() => {
    const element = scroller.current
    const kept = keptSpan.current
    if (!element || (kept.left === spanLeft && kept.right === spanRight)) return
    keptSpan.current = { left: spanLeft, right: spanRight }
    const before = metrics.read()
    if (before.scrollWidth > 0)
      element.scrollTo({ left: keepCentre(before, metricsOf(element)), behavior: 'instant' })
  }, [scroller, metrics, spanLeft, spanRight])

  const showsFrom = shows?.from
  const showsTo = shows?.to
  const measuredWhite = useRef(white)
  useEffect(() => {
    const element = scroller.current
    if (!element || showsFrom === undefined || showsTo === undefined) return
    const resized = measuredWhite.current !== white
    measuredWhite.current = white
    const now = resized ? metricsOf(element) : metrics.read()
    const left = scrollToReveal(now, spanOf(PIANO_LAYOUT.keys, { from: showsFrom, to: showsTo }))
    if (left !== null) element.scrollTo({ left, behavior: motion })
  }, [scroller, metrics, showsFrom, showsTo, motion, white])
}
