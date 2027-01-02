import { useCallback, useLayoutEffect } from 'react'

interface RootSizeNames {
  readonly block?: string
  readonly inline?: string
  readonly write?: (px: number) => string
}

const pixels = (px: number) => `${px}px`

const publishers = new Map<string, HTMLElement>()

function setOnRoot(name: string, value: string) {
  const root = document.documentElement.style
  if (root.getPropertyValue(name) !== value) root.setProperty(name, value)
}

export function useRootSize(
  element: HTMLElement | null,
  { block, inline, write = pixels }: RootSizeNames,
): () => void {
  const publish = useCallback(
    (height: number, width: number) => {
      if (block && publishers.get(block) === element) setOnRoot(block, write(height))
      if (inline && publishers.get(inline) === element) setOnRoot(inline, write(width))
    },
    [element, block, inline, write],
  )
  const measure = useCallback(() => {
    if (!element) return
    const box = element.getBoundingClientRect()
    publish(box.height, box.width)
  }, [element, publish])
  useLayoutEffect(() => {
    if (!element) return
    const root = document.documentElement.style
    const names = [block, inline].filter((name) => name !== undefined)
    for (const name of names) publishers.set(name, element)
    measure()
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
  }, [element, block, inline, publish, measure])
  return measure
}
