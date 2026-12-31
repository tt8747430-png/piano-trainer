import { inPopUp, isTyping, takesKey } from './guards'

const MOVES: ReadonlySet<string> = new Set([
  'Tab',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
])

export interface PageSpace {
  reachedByKeyboard(): boolean
  stop(): void
}

export function startPageSpace(): PageSpace {
  let moving = false
  let reached = false
  let held = false
  const toPage = (event: KeyboardEvent) =>
    !document.body.dispatchEvent(new KeyboardEvent(event.type, event))
  const keepFromControl = (event: KeyboardEvent) => {
    event.preventDefault()
    event.stopImmediatePropagation()
  }
  const onPointerDown = () => {
    moving = false
    reached = false
  }
  const onFocusIn = () => {
    reached = moving
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (MOVES.has(event.key)) moving = true
    if (event.key !== ' ' || reached || event.isComposing) return
    const { target } = event
    if (!takesKey(target) || isTyping(target) || inPopUp(target)) return
    if (!toPage(event)) return
    held = true
    keepFromControl(event)
  }
  const onKeyUp = (event: KeyboardEvent) => {
    if (event.key !== ' ' || !held || event.target === document.body) return
    held = false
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
