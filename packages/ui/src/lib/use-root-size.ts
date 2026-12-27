import { useLayoutEffect } from 'react'

export interface RootSizeNames {
  readonly block?: string
  readonly inline?: string
  readonly write?: (px: number) => string
}

const pixels = (px: number) => `${px}px`

const publishers = new Map<string, HTMLElement>()

export function useRootSize(
  element: HTMLElement | null,
  { block, inline, write = pixels }: RootSizeNames,
) {
  useLayoutEffect(() => {
    if (!element) return
    const root = document.documentElement.style
    const names = [block, inline].filter((name) => name !== undefined)
    for (const name of names) publishers.set(name, element)
    const publish = (height: number, width: number) => {
      if (block && publishers.get(block) === element) root.setProperty(block, write(height))
      if (inline && publishers.get(inline) === element) root.setProperty(inline, write(width))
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
      for (const name of names) {
        if (publishers.get(name) !== element) continue
        publishers.delete(name)
        root.removeProperty(name)
      }
    }
  }, [element, block, inline, write])
}
