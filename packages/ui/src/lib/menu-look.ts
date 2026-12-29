import { elementIn } from './elements'

export const FIVE_ROWS_DECIDE_THE_SIDE =
  'flex max-h-62 flex-col *:shrink-0 data-[side=top]:justify-end'

export const SCROLLS_INSIDE =
  'max-h-(--available-height) scroll-edges-y overflow-x-hidden overflow-y-auto overscroll-contain'

export const LAYER_MOTION =
  'origin-(--transform-origin) ease-(--ease-out) duration-quick data-closed:duration-press motion-reduce:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-[0.97] data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-[0.97]'

export const MENU_ROW =
  'flex min-h-11 w-full not-first:mt-0.5 cursor-default items-center gap-3 rounded-control px-3 py-1.5 text-left text-base select-none reacts focus-visible:-outline-offset-3 aria-disabled:opacity-50'

export const MENU_ROW_FACE = 'flex min-w-0 flex-1 items-center gap-3'

export const MENU_TICK = 'size-5 shrink-0 text-chosen-edge'

export const MENU_LABEL = 'px-3 pt-3 pb-1 text-sm font-semibold text-muted-foreground'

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
