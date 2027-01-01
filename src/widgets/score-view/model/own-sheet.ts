import { closestOf, SLOT_HOOK } from '@piano/ui/lib'

const SHEET = `${SLOT_HOOK.is('page-canvas')}, ${SLOT_HOOK.is('score-scroller')}`

export const ownSheet = (inside: Element | null): HTMLElement | null =>
  closestOf(inside, SHEET, HTMLElement)
