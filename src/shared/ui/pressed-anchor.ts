export type Anchor =
  Element | { getBoundingClientRect(): DOMRect; readonly contextElement: Element }

const PRESSABLE = 'button, a[href], [role=button], [role=menuitem], [role=option], [role=row]'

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
export function standAt(control: Element) {
  pressed = control
  opener = control
  behind = null
  pressedAt = performance.now()
}
function notePress(target: EventTarget | null) {
  if (!(target instanceof Element)) return
  const control = target.closest(PRESSABLE)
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
      if (event.key === 'Enter' || event.key === ' ') notePress(document.activeElement)
    },
    true,
  )
}
