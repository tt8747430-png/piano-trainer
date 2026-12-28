import {
  expectKeyboard,
  keyboardOpen,
  REVEAL_GAP,
  subscribeKeyboard,
  visibleBottom,
} from './keyboard-viewport'
import { SLOT_HOOK } from '@piano/ui/lib'

interface RevealBand {
  readonly top: number
  readonly bottom: number
}

function revealOffset(view: RevealBand, field: RevealBand, gap = REVEAL_GAP): number {
  if (field.top < view.top + gap) return field.top - gap - view.top
  if (field.bottom > view.bottom - gap) {
    return Math.min(field.bottom + gap - view.bottom, field.top - gap - view.top)
  }
  return 0
}

const NOT_TYPED = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
])

export function isTextField(node: EventTarget | null): node is HTMLElement {
  if (node instanceof HTMLTextAreaElement) return !node.readOnly && !node.disabled
  if (node instanceof HTMLInputElement) {
    return !node.readOnly && !node.disabled && !NOT_TYPED.has(node.type)
  }
  return node instanceof HTMLElement && node.isContentEditable === true
}

const TOP_CHROME = `${SLOT_HOOK.is('screen-bar')}:not([data-hidden]), ${SLOT_HOOK.is('sticky-bar')}`

function scrollerOf(field: HTMLElement): Element | null {
  if (field.closest('[role="dialog"], [role="alertdialog"]')) return null
  for (let node = field.parentElement; node; node = node.parentElement) {
    if (node === document.body || node === document.documentElement) break
    const style = getComputedStyle(node)
    if (style.position === 'fixed') return null
    if (/auto|scroll/.test(style.overflowY) && node.scrollHeight > node.clientHeight) return node
  }
  return document.documentElement
}

function roomIn(scroller: Element): RevealBand {
  if (scroller !== document.documentElement) {
    const box = scroller.getBoundingClientRect()
    return { top: box.top, bottom: Math.min(box.bottom, visibleBottom()) }
  }
  let top = 0
  for (const chrome of document.querySelectorAll(TOP_CHROME)) {
    const box = chrome.getBoundingClientRect()
    if (box.height > 0) top = Math.max(top, box.bottom)
  }
  return { top, bottom: visibleBottom() }
}

function shownOf(field: HTMLElement): Element | null {
  if (!field.isContentEditable) return field.closest('label') ?? field
  const caret = document.getSelection()?.focusNode ?? null
  const line = caret instanceof Element ? caret : (caret?.parentElement ?? null)
  return line && line !== field && field.contains(line) ? line : null
}

function reveal(field: HTMLElement) {
  if (!keyboardOpen()) return
  const scroller = scrollerOf(field)
  if (!scroller) return
  const room = roomIn(scroller)
  if (room.bottom - room.top <= 2 * REVEAL_GAP) return
  const shown = shownOf(field)
  if (!shown) return
  const delta = revealOffset(room, shown.getBoundingClientRect())
  if (delta !== 0) scroller.scrollTop += delta
}

export function startKeyboardReveal(): () => void {
  let focusing = false
  const onFocusIn = (event: FocusEvent) => {
    if (!isTextField(event.target)) {
      expectKeyboard(false)
      return
    }
    focusing = true
    expectKeyboard(true)
    focusing = false
    reveal(event.target)
  }
  const onFocusOut = (event: FocusEvent) => {
    if (!isTextField(event.relatedTarget)) expectKeyboard(false)
  }
  const unsubscribe = subscribeKeyboard(() => {
    if (focusing) return
    const active = document.activeElement
    if (isTextField(active)) reveal(active)
  })
  document.addEventListener('focusin', onFocusIn)
  document.addEventListener('focusout', onFocusOut)
  return () => {
    document.removeEventListener('focusin', onFocusIn)
    document.removeEventListener('focusout', onFocusOut)
    unsubscribe()
    expectKeyboard(false)
  }
}
