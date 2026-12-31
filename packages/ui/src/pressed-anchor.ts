export type Anchor =
  Element | { getBoundingClientRect(): DOMRect; readonly contextElement: Element }

const PRESSABLE = 'button, a[href], [role=button], [role=menuitem], [role=option], [role=row]'

const SENT_WITH_ENTER = `${PRESSABLE}, input`
const PAGE_TOP = 64

export const pageTop: Anchor = {
  get contextElement() {
    return document.body
  },
  getBoundingClientRect: () => new DOMRect(window.innerWidth / 2, PAGE_TOP, 0, 0),
}

let pressed: Element | null = null
let pressedAt = 0
let opener: Element | null = null
let behind: Element | null = null
export const justPressed = (): Anchor | null => {
  if (performance.now() - pressedAt >= 1000 || pressed === null) return null
  const control = pressed
  const back = behind
  if (back === null) return control
  return {
    contextElement: control,
    getBoundingClientRect: () => {
      const gone =
        !control.isConnected || control.closest('[data-ending-style], [data-closed]') !== null
      return (gone ? back : control).getBoundingClientRect()
    },
  }
}
export function onlyCloses(event: Event, opened: Anchor | null) {
  const control = opened instanceof Element ? opened : opened?.contextElement
  if (!(event.target instanceof Node) || !control?.contains(event.target)) return
  if (event.type === 'click') return event.stopPropagation()
  const stop = (click: Event) => click.stopPropagation()
  const done = () => document.removeEventListener('click', stop, true)
  document.addEventListener('click', stop, { capture: true, once: true })
  document.addEventListener('pointerdown', done, { capture: true, once: true })
}
export function standAt(control: Element) {
  pressed = control
  opener = control
  behind = null
  pressedAt = performance.now()
}
function notePress(target: EventTarget | null, pressable = PRESSABLE) {
  if (!(target instanceof Element)) return
  const control = target.closest(pressable)
  if (control === null) return
  const menu = control.closest('[role=menu], [role=listbox]')
  pressed =
    (menu === null
      ? null
      : document.querySelector('[aria-haspopup][aria-expanded=true], [data-popup-open]')) ?? control
  const inDialog = control.closest('[role=dialog], [role=alertdialog]') !== null
  behind = inDialog ? opener : null
  if (!inDialog) opener = pressed
  pressedAt = performance.now()
}
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (event) => notePress(event.target), true)
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Enter') notePress(document.activeElement, SENT_WITH_ENTER)
      else if (event.key === ' ') notePress(document.activeElement)
    },
    true,
  )
}
