import type { ScrollMetrics } from '../../lib/keyboard-view'
import type { RefObject } from 'react'

const NOT_LAID_OUT: ScrollMetrics = { scrollLeft: 0, clientWidth: 0, scrollWidth: 0 }

export const metricsOf = (element: HTMLElement): ScrollMetrics => ({
  scrollLeft: element.scrollLeft,
  clientWidth: element.clientWidth,
  scrollWidth: element.scrollWidth,
})

const same = (a: ScrollMetrics, b: ScrollMetrics) =>
  a.scrollLeft === b.scrollLeft &&
  a.clientWidth === b.clientWidth &&
  a.scrollWidth === b.scrollWidth

interface ScrollStore {
  readonly subscribe: (onChange: () => void) => () => void
  readonly read: () => ScrollMetrics
}

const stores = new WeakMap<HTMLElement, ScrollStore>()

function storeOf(element: HTMLElement): ScrollStore {
  const known = stores.get(element)
  if (known) return known
  const listeners = new Set<() => void>()
  let kept: ScrollMetrics = metricsOf(element)
  let followed = false
  const keep = (next: ScrollMetrics) => {
    if (same(kept, next)) return
    kept = next
    for (const listener of listeners) listener()
  }
  const scrolled = () => keep({ ...kept, scrollLeft: element.scrollLeft })
  const resized = () => keep(metricsOf(element))
  const observer = new ResizeObserver(resized)
  const store: ScrollStore = {
    subscribe(onChange) {
      if (!followed) {
        followed = true
        keep(metricsOf(element))
        element.addEventListener('scroll', scrolled, { passive: true })
        window.addEventListener('resize', resized)
        observer.observe(element)
        if (element.firstElementChild) observer.observe(element.firstElementChild)
      }
      listeners.add(onChange)
      return () => {
        listeners.delete(onChange)
        if (listeners.size > 0) return
        followed = false
        element.removeEventListener('scroll', scrolled)
        window.removeEventListener('resize', resized)
        observer.disconnect()
      }
    },
    read: () => {
      if (!followed) {
        const next = metricsOf(element)
        if (!same(kept, next)) kept = next
      }
      return kept
    },
  }
  stores.set(element, store)
  return store
}

export function scrollStore(scroller: RefObject<HTMLElement | null>): ScrollStore {
  return {
    subscribe: (onChange) => {
      const element = scroller.current
      return element ? storeOf(element).subscribe(onChange) : () => {}
    },
    read: () => {
      const element = scroller.current
      return element ? storeOf(element).read() : NOT_LAID_OUT
    },
  }
}
