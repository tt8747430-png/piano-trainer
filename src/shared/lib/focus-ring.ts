import { DRAWS_RING_HOOK, POINTER_HOOK } from '@piano/ui/lib'
import { isTextField } from './keyboard-reveal'

const MOVES: ReadonlySet<string> = new Set([
  'Tab',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
])

export function startFocusRing(): () => void {
  let byPointer = false
  let quiet: readonly Element[] = []
  const mark = (elements: readonly Element[]) => {
    for (const element of quiet)
      if (!elements.includes(element)) element.removeAttribute(POINTER_HOOK.attribute)
    for (const element of elements) element.toggleAttribute(POINTER_HOOK.attribute, true)
    quiet = elements
  }
  const hideRingOf = (focused: EventTarget | null) => {
    if (!(focused instanceof Element) || focused === document.body) return
    const around = focused.closest(DRAWS_RING_HOOK.any)
    mark(around ? [focused, around] : [focused])
  }
  const onPointerDown = () => {
    byPointer = true
    hideRingOf(document.activeElement)
  }
  const onFocusIn = (event: FocusEvent) => {
    if (byPointer) hideRingOf(event.target)
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || !MOVES.has(event.key)) return
    if (event.key !== 'Tab' && isTextField(event.target)) return
    byPointer = false
    mark([])
  }
  const started = new AbortController()
  const first = { capture: true, signal: started.signal }
  document.addEventListener('pointerdown', onPointerDown, first)
  document.addEventListener('focusin', onFocusIn, first)
  document.addEventListener('keydown', onKeyDown, first)
  return () => {
    started.abort()
    mark([])
  }
}
