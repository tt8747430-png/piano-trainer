export const footRoom = (scroller: Element): number =>
  Number.parseFloat(getComputedStyle(scroller).scrollPaddingBottom) || 0

export function inSight(element: Element, scroller: Element): boolean {
  const box = element.getBoundingClientRect()
  const room = scroller.getBoundingClientRect()
  return box.top >= room.top && box.bottom <= room.bottom - footRoom(scroller)
}

const THIRD = 1 / 3
const KEPT_AT = 1 / 4

export function systemScroll({
  top,
  height,
  held,
  room,
}: {
  top: number
  height: number
  held: number
  room: number
}): number | null {
  if (top >= held && top <= held + room * THIRD && top + height <= held + room) return null
  return top - (held + Math.max(0, Math.min(room * KEPT_AT, room - height)))
}
