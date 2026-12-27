const DOUBLE_MS = 400
const DOUBLE_PX = 12
const CONTROL = 'a, button, input, label, [role=button], [role=menuitem], [role=option]'
const CLOSING = '[data-closed], [data-ending-style]'
const PRESS = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'] as const

interface Press {
  readonly control: Element
  readonly name: string
  readonly at: number
  readonly x: number
  readonly y: number
}

const nameOf = (control: Element) => control.getAttribute('aria-label') ?? control.textContent
const gone = (control: Element) => !control.isConnected || control.closest(CLOSING) !== null

export function dropStrayPresses(page: Window): () => void {
  let last: Press | null = null
  let stray = false
  const isStray = (event: MouseEvent, control: Element | null) =>
    last !== null &&
    control !== null &&
    control !== last.control &&
    (event.detail > 1 || event.timeStamp - last.at < DOUBLE_MS) &&
    Math.hypot(event.clientX - last.x, event.clientY - last.y) < DOUBLE_PX &&
    gone(last.control) &&
    nameOf(control) !== last.name
  const watch = (event: MouseEvent) => {
    const control = event.target instanceof Element ? event.target.closest(CONTROL) : null
    if (event.type === 'pointerdown') stray = isStray(event, control)
    if (event.type === 'mousedown') stray ||= isStray(event, control)
    if (stray) {
      event.preventDefault()
      event.stopImmediatePropagation()
    } else if (event.type === 'click' && control)
      last = {
        control,
        name: nameOf(control),
        at: event.timeStamp,
        x: event.clientX,
        y: event.clientY,
      }
    if (event.type === 'click') stray = false
  }
  for (const type of PRESS) page.addEventListener(type, watch, true)
  return () => {
    for (const type of PRESS) page.removeEventListener(type, watch, true)
  }
}
