import { useCallback, useLayoutEffect, useRef } from 'react'

type Watch = (box: HTMLElement | null) => (() => void) | undefined

export function usePageScroll(innerPage: string | null, watch?: Watch) {
  const scroller = useRef<HTMLElement>(null)
  const firstPageAt = useRef(0)
  const ref = useCallback(
    (box: HTMLElement | null) => {
      scroller.current = box
      return watch?.(box)
    },
    [watch],
  )
  useLayoutEffect(() => {
    scroller.current?.scrollTo({
      top: innerPage === null ? firstPageAt.current : 0,
      behavior: 'instant',
    })
  }, [innerPage])
  const onScroll = () => {
    if (scroller.current && innerPage === null) firstPageAt.current = scroller.current.scrollTop
  }
  return { ref, onScroll }
}
