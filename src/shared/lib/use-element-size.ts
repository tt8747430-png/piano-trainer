import { useLayoutEffect, useState, type RefObject } from 'react'
import { flushSync } from 'react-dom'

export function useElementSize(element: RefObject<HTMLElement | null>): {
  width: number
  height: number
} {
  const [size, setSize] = useState({ width: 0, height: 0 })
  useLayoutEffect(() => {
    const target = element.current
    if (!target) return
    const observer = new ResizeObserver(([entry]) =>
      flushSync(() =>
        setSize({
          width: entry?.contentBoxSize[0]?.inlineSize ?? 0,
          height: entry?.contentBoxSize[0]?.blockSize ?? 0,
        }),
      ),
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [element])
  return size
}
