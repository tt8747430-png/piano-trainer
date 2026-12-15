import { useLayoutEffect } from 'react'

export interface RootSizeNames {
  readonly block?: string
  readonly inline?: string
  readonly write?: (px: number) => string
}

const pixels = (px: number) => `${px}px`

export function useRootSize(
  element: HTMLElement | null,
  { block, inline, write = pixels }: RootSizeNames,
) {
  useLayoutEffect(() => {
    if (!element) return
    const root = document.documentElement.style
    const publish = (height: number, width: number) => {
      if (block) root.setProperty(block, write(height))
      if (inline) root.setProperty(inline, write(width))
    }
    const box = element.getBoundingClientRect()
    publish(box.height, box.width)
    const observer = new ResizeObserver(([entry]) => {
      const size = entry?.borderBoxSize[0]
      publish(size?.blockSize ?? 0, size?.inlineSize ?? 0)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      if (block) root.removeProperty(block)
      if (inline) root.removeProperty(inline)
    }
  }, [element, block, inline, write])
}
