import { SLOT_HOOK } from '@piano/ui/lib'

export function uprightScrollerOf(element: Element): HTMLElement | null {
  const line = element.closest(SLOT_HOOK.is('sheet-system'))
  for (let box = line?.parentElement; box; box = box.parentElement) {
    const { overflowY } = getComputedStyle(box)
    if ((overflowY === 'auto' || overflowY === 'scroll') && box.scrollHeight > box.clientHeight)
      return box
  }
  return null
}
