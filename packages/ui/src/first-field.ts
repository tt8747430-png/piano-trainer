import { elementIn } from './lib/elements'

const FIELD =
  ':is(input:not([type=hidden], [type=checkbox], [type=radio], [type=range], [type=file], [type=color], [type=button], [type=submit]), textarea):not(:disabled, [readonly], [tabindex="-1"]), [contenteditable=""], [contenteditable=true]'

export const firstField = (root: ParentNode | null | undefined): HTMLElement | null =>
  elementIn(root, FIELD, HTMLElement)
