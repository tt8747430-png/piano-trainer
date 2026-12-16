import { BAR_HOOK } from './dom-hooks'

export function barUnder(x: number, y: number): number | null {
  for (const element of document.elementsFromPoint(x, y)) {
    const bar = element.closest(BAR_HOOK.any)
    if (bar) return Number(BAR_HOOK.read(bar))
  }
  return null
}
