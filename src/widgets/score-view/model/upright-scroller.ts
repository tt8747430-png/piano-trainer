import { overflows, scrollerOf, SLOT_HOOK } from '@piano/ui/lib'

export function uprightScrollerOf(element: Element): Element | null {
  const line = element.closest(SLOT_HOOK.is('sheet-system'))
  return line && scrollerOf(line, overflows)
}
