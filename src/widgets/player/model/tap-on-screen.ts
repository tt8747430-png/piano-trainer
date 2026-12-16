import { AREA_HOOK } from '@/shared/ui'
type DockTap = 'show' | 'toggle' | 'none'

const CONTROL =
  'button, a, input, select, textarea, label, [role="slider"], [role="dialog"], [role="menu"], [role="listbox"], [role="radio"], [role="radiogroup"], [role="tab"], [role="switch"], [role="checkbox"]'

export function dockTap(target: Element): DockTap {
  if (target.closest(`${AREA_HOOK.is('dock')}, ${AREA_HOOK.is('keys')}`)) return 'none'
  if (target.closest(AREA_HOOK.is('sheet'))?.contains(target) && target.closest('button'))
    return 'show'
  if (target.closest(CONTROL)) return 'none'
  return 'toggle'
}
