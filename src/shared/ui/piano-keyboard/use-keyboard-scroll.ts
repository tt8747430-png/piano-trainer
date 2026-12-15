import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import {
  keepCentre,
  onWhiteEdge,
  scrollToCentre,
  scrollToReveal,
  scrollToShow,
  spanOf,
  useScrollMotion,
  type KeyGeometry,
  type KeySize,
  type KeySpan,
} from '@/shared/lib'
import type { KeyRange } from '@/shared/lib/music'
import { scrollStore } from './use-scroll-view'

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
  useEffect(() => metrics.subscribe(() => undefined), [metrics])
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
    const left =
      inView && !fits
        ? onWhiteEdge(now, keys, scrollToShow(now, spanOf(keys, inView)))
        : scrollToCentre(now, (span.left + span.right) / 200)
    element.scrollTo({ left, behavior })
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
      element.scrollTo({ left: keepCentre(before, element.scrollWidth), behavior: 'instant' })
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
