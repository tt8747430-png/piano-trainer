import { BESIDE_PAGE_HOOK } from '../dom-hooks'

const PRESSED_INPUTS = ['range', 'checkbox', 'radio'].map((type) => `input[type="${type}"]`)

const FIELDS = `input:not(${PRESSED_INPUTS.join(', ')}), textarea, select, [contenteditable]:not([contenteditable="false"])`

const POP_UPS = ['dialog', 'alertdialog', 'menu', 'listbox'].map(
  (role) => `[role="${role}"]:not(${BESIDE_PAGE_HOOK.any})`,
)

const CONTROLS = [
  'a[href]',
  'button',
  'summary',
  ...PRESSED_INPUTS,
  ...[
    'button',
    'switch',
    'slider',
    'radio',
    'checkbox',
    'tab',
    'menuitem',
    'option',
    'combobox',
    'listbox',
  ].map((role) => `[role="${role}"]`),
].join(', ')

const within = (target: EventTarget | null, selector: string) =>
  target instanceof Element && target.closest(selector) !== null

export const isTyping = (target: EventTarget | null): boolean => within(target, FIELDS)

export const inPopUp = (target: EventTarget | null): boolean => within(target, POP_UPS.join(', '))

export const takesKey = (target: EventTarget | null): boolean =>
  isTyping(target) || within(target, CONTROLS)
