import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { useLatestCallback } from './use-latest-callback'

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

function useMeasured<Shown>(
  element: RefObject<HTMLElement | null>,
  read: (size: Size, was: Shown | null) => Shown,
): Shown {
  const [shown, setShown] = useState(() => read(NOTHING, null))
  const report = useLatestCallback((size: Size) => setShown((was) => read(size, was)))
  const watcher = useRef<ReturnType<typeof sizeWatcher> | null>(null)
  useLayoutEffect(() => {
    const made = sizeWatcher(report)
    watcher.current = made
    return () => made.stop()
  }, [report])
  useLayoutEffect(() => {
    watcher.current?.watch(element.current)
  })
  return shown
}

const sameSize = (size: Size, was: Size | null) =>
  was && was.width === size.width && was.height === size.height ? was : size
const widthOf = ({ width }: Size) => width
const heightOf = ({ height }: Size) => height

export const useElementSize = (element: RefObject<HTMLElement | null>): Size =>
  useMeasured(element, sameSize)

export const useElementWidth = (element: RefObject<HTMLElement | null>): number =>
  useMeasured(element, widthOf)

export const useElementHeight = (element: RefObject<HTMLElement | null>): number =>
  useMeasured(element, heightOf)

export const useHasWidth = (element: RefObject<HTMLElement | null>, least: number): boolean =>
  useMeasured(element, ({ width }) => width >= least)
