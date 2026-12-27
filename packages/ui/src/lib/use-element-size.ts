import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { flushSync } from 'react-dom'

export function useElementSize(element: RefObject<HTMLElement | null>): {
  width: number
  height: number
} {
  const [size, setSize] = useState({ width: 0, height: 0 })
  const observer = useRef<ResizeObserver | null>(null)
  const watched = useRef<HTMLElement | null>(null)
  useLayoutEffect(() => {
    observer.current = new ResizeObserver(([entry]) =>
      flushSync(() =>
        setSize({
          width: entry?.contentBoxSize[0]?.inlineSize ?? 0,
          height: entry?.contentBoxSize[0]?.blockSize ?? 0,
        }),
      ),
    )
    return () => {
      observer.current?.disconnect()
      watched.current = null
    }
  }, [])
  useLayoutEffect(() => {
    const target = element.current
    if (target === watched.current) return
    observer.current?.disconnect()
    if (target) observer.current?.observe(target)
    watched.current = target
  })
  return size
}
