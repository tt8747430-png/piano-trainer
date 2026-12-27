import {
  keepCentre,
  onWhiteEdge,
  scrollToCentre,
  scrollToReveal,
  scrollToShow,
  type ScrollMetrics,
} from '../../lib/keyboard-view'
import { spanOf, type KeyGeometry, type KeySpan } from '../../lib/keyboard-layout'
import { useScrollMotion } from '../../lib/use-scroll-motion'
import type { KeySize } from '../../lib/keyboard-choices'
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import type { KeyRange } from '@piano/music'
import { metricsOf, scrollStore } from './use-scroll-view'

export function useKeyboardScroll(
  scroller: RefObject<HTMLElement | null>,
  keys: readonly KeyGeometry[],
  span: KeySpan,
  inView: KeyRange | undefined,
  keySize: KeySize,
  white = '',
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
    const left = inView ? scrollToReveal(kept, spanOf(keys, inView)) : null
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
    const now = {
      scrollLeft: 0,
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }
    const behavior = opened.current ? motion : 'instant'
    opened.current = true
    if (now.scrollWidth <= now.clientWidth) return
    const fits = ((span.right - span.left) / 100) * now.scrollWidth <= now.clientWidth + 1
    if (inView && !fits) {
      const left = onWhiteEdge(now, keys, scrollToShow(now, spanOf(keys, inView)))
      element.scrollTo({ left, behavior })
      return
    }
    const centre = scrollToCentre(now, (span.left + span.right) / 200)
    const shown = inView
      ? scrollToReveal({ ...now, scrollLeft: centre }, spanOf(keys, inView))
      : null
    element.scrollTo({ left: shown ?? centre, behavior })
  })

  useLayoutEffect(() => {
    const element = scroller.current
    if (element) centreOnRange(element)
  }, [scroller, keySize])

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

  const viewFrom = inView?.from
  const viewTo = inView?.to
  const measuredWhite = useRef(white)
  useEffect(() => {
    const element = scroller.current
    if (!element || viewFrom === undefined || viewTo === undefined) return
    const resized = measuredWhite.current !== white
    measuredWhite.current = white
    const now = resized
      ? {
          scrollLeft: element.scrollLeft,
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth,
        }
      : metrics.read()
    const left = scrollToReveal(now, spanOf(keys, { from: viewFrom, to: viewTo }))
    if (left !== null) element.scrollTo({ left, behavior: motion })
  }, [scroller, metrics, keys, viewFrom, viewTo, motion, white])
}
