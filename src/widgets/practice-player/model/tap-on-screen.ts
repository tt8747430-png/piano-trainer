type DockTap = 'show' | 'toggle' | 'none'

const CONTROL =
  'button, a, input, select, textarea, label, [role="slider"], [role="dialog"], [role="menu"], [role="listbox"], [role="radio"], [role="radiogroup"], [role="tab"], [role="switch"], [role="checkbox"]'

export function dockTap(target: Element): DockTap {
  if (target.closest('[data-area="dock"], [data-area="keys"]')) return 'none'
  if (target.closest('[data-area="sheet"]')?.contains(target) && target.closest('button'))
    return 'show'
  if (target.closest(CONTROL)) return 'none'
  return 'toggle'
}
