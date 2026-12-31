import { SLOT_HOOK } from './lib/dom-hooks'
import { elementIn, elementsIn } from './lib/elements'

const FIELD = `:is(input:not([type=hidden], [type=checkbox], [type=radio], [type=range], [type=file], [type=color], [type=button], [type=submit]), textarea):not(:disabled, [readonly], [tabindex="-1"], ${SLOT_HOOK.is('stepper')} *), [contenteditable=""], [contenteditable=true]`

export const firstField = (root: ParentNode | null | undefined): HTMLElement | null =>
  elementIn(root, FIELD, HTMLElement)

const STOP =
  ':is(a[href], button, input, textarea, [tabindex="0"], [contenteditable=true]):not(:disabled, [tabindex="-1"])'

export function chosenInList(
  root: ParentNode | null | undefined,
  head: Element | null,
): HTMLElement | null {
  const first = elementsIn(root, STOP, HTMLElement).find((each) => !head?.contains(each))
  return first?.role === 'option' ? first : null
}
