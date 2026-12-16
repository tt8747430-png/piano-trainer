import { vi } from 'vitest'

export function stubResizeObserver({
  height = 64,
  width = 0,
}: { height?: number; width?: number } = {}) {
  class FakeObserver implements ResizeObserver {
    private readonly callback: ResizeObserverCallback
    constructor(callback: ResizeObserverCallback) {
      this.callback = callback
    }
    observe(target: Element) {
      const size = [{ blockSize: height, inlineSize: width }]
      queueMicrotask(() =>
        this.callback(
          [
            {
              target,
              borderBoxSize: size,
              contentBoxSize: size,
              devicePixelContentBoxSize: size,
              contentRect: target.getBoundingClientRect(),
            },
          ],
          this,
        ),
      )
    }
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal('ResizeObserver', FakeObserver)
}
