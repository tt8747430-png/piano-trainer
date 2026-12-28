import { elementIn } from './elements'

export const FIVE_ROWS_DECIDE_THE_SIDE =
  'flex max-h-62 flex-col *:shrink-0 data-[side=top]:justify-end'

export const SCROLLS_INSIDE =
  'max-h-(--available-height) scroll-edges-y overflow-x-hidden overflow-y-auto overscroll-contain'

const CHOSEN = '[role=menuitemradio][aria-checked=true], [role=option][aria-selected=true]'

const ROW = '[role^=menuitem], [role=option]'

export function startAtChosen(frame: HTMLElement | null) {
  if (!frame) return
  const placed = new ResizeObserver(() => {
    placed.disconnect()
    const row = elementIn(frame, CHOSEN, HTMLElement)
    if (!row) return
    const room = frame.getBoundingClientRect()
    const at = row.getBoundingClientRect()
    if (at.top < room.top || at.bottom > room.bottom)
      frame.scrollTop += at.top - room.top - (room.height - at.height) / 2
    const focused = document.activeElement
    if (focused !== row && focused?.matches(ROW) && frame.contains(focused))
      row.focus({ preventScroll: true })
  })
  placed.observe(frame)
  return () => placed.disconnect()
}
