import { vi } from 'vitest'

export function stubIntersectionObserver({
  visible,
  where = () => true,
}: {
  visible: boolean
  where?: (element: Element) => boolean
}) {
  const observers = new Set<FakeObserver>()

  class FakeObserver implements IntersectionObserver {
    readonly root = null
    readonly rootMargin = '0px'
    readonly thresholds = [0]
    readonly scrollMargin = '0px'
    readonly elements = new Set<Element>()
    private readonly callback: IntersectionObserverCallback
    constructor(callback: IntersectionObserverCallback) {
      this.callback = callback
      observers.add(this)
    }
    observe(element: Element) {
      this.elements.add(element)
      if (visible && where(element)) queueMicrotask(() => this.report([element]))
    }
    unobserve(element: Element) {
      this.elements.delete(element)
    }
    disconnect() {
      this.elements.clear()
      observers.delete(this)
    }
    takeRecords(): IntersectionObserverEntry[] {
      return []
    }
    report(elements: Iterable<Element>) {
      const entries = [...elements].map((target) => ({
        target,
        isIntersecting: true,
        intersectionRatio: 1,
        time: 0,
        boundingClientRect: target.getBoundingClientRect(),
        intersectionRect: target.getBoundingClientRect(),
        rootBounds: null,
      }))
      if (entries.length > 0) this.callback(entries, this)
    }
  }

  vi.stubGlobal('IntersectionObserver', FakeObserver)
  return {
    show() {
      for (const observer of [...observers]) observer.report([...observer.elements])
    },
  }
}
