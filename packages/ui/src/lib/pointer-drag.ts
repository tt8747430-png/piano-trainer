import { followPointer } from './follow-pointer'

export const callOffPress = (on: EventTarget, pointerId: number, isPrimary = true) =>
  on.dispatchEvent(
    new PointerEvent('pointercancel', {
      pointerId,
      pointerType: 'touch',
      isPrimary,
      bubbles: true,
    }),
  )

export function swallowClick(): () => void {
  const swallow = (event: MouseEvent) => {
    event.stopPropagation()
    event.preventDefault()
  }
  window.addEventListener('click', swallow, { capture: true, once: true })
  const release = () => window.removeEventListener('click', swallow, { capture: true })
  window.setTimeout(release, 0)
  return release
}

export function escapeCallsOff(on: EventTarget, pointerId: number): () => void {
  const pressed = new AbortController()
  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      window.addEventListener('pointerup', swallowClick, { capture: true, once: true })
      callOffPress(on, pointerId)
    },
    { capture: true, signal: pressed.signal },
  )
  return () => pressed.abort()
}

export function zoomOf(
  element: HTMLElement,
  box: DOMRect = element.getBoundingClientRect(),
): number {
  const laid = element.offsetWidth
  return laid > 0 && box.width > 0 ? box.width / laid : 1
}

export function followDrag(
  start: { readonly pointerId: number },
  onMove: (event: PointerEvent) => void,
  onDrop: (event: PointerEvent) => void,
  onFinish: () => void = () => undefined,
): void {
  followPointer(start, onMove, (event) => {
    onFinish()
    if (event.type !== 'pointercancel') onDrop(event)
  })
}
