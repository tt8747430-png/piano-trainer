import { useCallback, type RefCallback } from 'react'

const ROW = 'tr, li, [data-slot="row-frame"]'

export interface Point {
  readonly x: number
  readonly y: number
}

export function useRowRightClick(open: (at: Point) => void): RefCallback<HTMLElement> {
  return useCallback(
    (button: HTMLElement | null) => {
      const row = button?.closest(ROW)
      if (!(row instanceof HTMLElement)) return
      const onContextMenu = (event: MouseEvent) => {
        const touched = 'pointerType' in event && event.pointerType === 'touch'
        const own = event.target instanceof Element && event.target.closest(ROW) === row
        if (touched || !own || event.defaultPrevented) return
        event.preventDefault()
        open({ x: event.clientX, y: event.clientY })
      }
      row.addEventListener('contextmenu', onContextMenu)
      return () => row.removeEventListener('contextmenu', onContextMenu)
    },
    [open],
  )
}
