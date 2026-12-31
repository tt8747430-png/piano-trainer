import { inPopUp, isTyping, takesArrows, takesKey } from './guards'

export const ARROWS: ReadonlySet<string> = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
])

export interface PageKeys {
  reachedByKeyboard(): boolean
  stop(): void
}

export function startPageKeys(): PageKeys {
  let moving = false
  let reached = false
  const held = new Set<string>()
  const toPage = (event: KeyboardEvent) =>
    !document.body.dispatchEvent(new KeyboardEvent(event.type, event))
  const keepFromControl = (event: KeyboardEvent) => {
    event.preventDefault()
    event.stopImmediatePropagation()
  }
  const clickedLeaves = ({ key, target, isComposing }: KeyboardEvent) =>
    !reached &&
    !isComposing &&
    (key === ' ' || (ARROWS.has(key) && !takesArrows(target))) &&
    takesKey(target) &&
    !isTyping(target) &&
    !inPopUp(target)
  const onPointerDown = () => {
    moving = false
    reached = false
  }
  const onFocusIn = () => {
    reached = moving
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (clickedLeaves(event) && toPage(event)) {
      held.add(event.key)
      keepFromControl(event)
      return
    }
    if (event.key === 'Tab' || ARROWS.has(event.key)) moving = true
  }
  const onKeyUp = (event: KeyboardEvent) => {
    if (event.target === document.body || !held.delete(event.key)) return
    toPage(event)
    keepFromControl(event)
  }
  window.addEventListener('pointerdown', onPointerDown, true)
  window.addEventListener('focusin', onFocusIn, true)
  window.addEventListener('keydown', onKeyDown, true)
  window.addEventListener('keyup', onKeyUp, true)
  return {
    reachedByKeyboard: () => reached,
    stop: () => {
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('focusin', onFocusIn, true)
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('keyup', onKeyUp, true)
    },
  }
}
