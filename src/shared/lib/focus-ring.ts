import { POINTER_HOOK } from '@piano/ui/lib'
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
  const root = document.documentElement
  const onPointerDown = () => root.toggleAttribute(POINTER_HOOK.attribute, true)
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || !MOVES.has(event.key)) return
    if (event.key !== 'Tab' && isTextField(event.target)) return
    root.toggleAttribute(POINTER_HOOK.attribute, false)
  }
  document.addEventListener('pointerdown', onPointerDown, { capture: true })
  document.addEventListener('keydown', onKeyDown, { capture: true })
  return () => {
    document.removeEventListener('pointerdown', onPointerDown, { capture: true })
    document.removeEventListener('keydown', onKeyDown, { capture: true })
    root.toggleAttribute(POINTER_HOOK.attribute, false)
  }
}
