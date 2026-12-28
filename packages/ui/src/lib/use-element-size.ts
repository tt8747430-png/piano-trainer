import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { flushSync } from 'react-dom'

interface Size {
  readonly width: number
  readonly height: number
}

const NOTHING: Size = { width: 0, height: 0 }

function contentSize(element: HTMLElement): Size {
  const style = getComputedStyle(element)
  const inside = (box: number, ...edges: readonly string[]) =>
    Math.max(0, box - edges.reduce((sum, edge) => sum + (Number.parseFloat(edge) || 0), 0))
  return {
    width: inside(element.clientWidth, style.paddingLeft, style.paddingRight),
    height: inside(element.clientHeight, style.paddingTop, style.paddingBottom),
  }
}

function sizeWatcher(report: (size: Size) => void) {
  const observer = new ResizeObserver(([entry]) =>
    flushSync(() =>
      report({
        width: entry?.contentBoxSize[0]?.inlineSize ?? 0,
        height: entry?.contentBoxSize[0]?.blockSize ?? 0,
      }),
    ),
  )
  let watched: HTMLElement | null = null
  return {
    watch(element: HTMLElement | null) {
      if (element === watched) return
      observer.disconnect()
      watched = element
      if (!element) return
      report(contentSize(element))
      observer.observe(element)
    },
    stop: () => observer.disconnect(),
  }
}

export function useElementSize(element: RefObject<HTMLElement | null>): Size {
  const [size, setSize] = useState(NOTHING)
  const watcher = useRef<ReturnType<typeof sizeWatcher> | null>(null)
  useLayoutEffect(() => {
    const made = sizeWatcher(setSize)
    watcher.current = made
    return () => made.stop()
  }, [])
  useLayoutEffect(() => {
    watcher.current?.watch(element.current)
  })
  return size
}
