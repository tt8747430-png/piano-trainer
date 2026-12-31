import { modHeld, type KeyPress } from './combo'

interface Reserved {
  readonly codes: readonly string[]
  readonly mod?: true
  readonly alt?: true
  readonly shift?: boolean
}

const PAGE_ZOOM: Reserved = { codes: ['Equal', 'Minus', 'Digit0'], mod: true }

const ON_A_MAC: readonly Reserved[] = [
  PAGE_ZOOM,
  { codes: ['KeyN', 'KeyQ', 'KeyT', 'KeyW', 'Tab', 'Space', 'Backquote'], mod: true },
  { codes: ['KeyH', 'KeyM'], mod: true, shift: false },
  { codes: ['Digit3', 'Digit4', 'Digit5'], mod: true, shift: true },
  { codes: ['Escape', 'Space'], mod: true, alt: true },
]

const ELSEWHERE: readonly Reserved[] = [
  PAGE_ZOOM,
  { codes: ['KeyN', 'KeyT', 'KeyW', 'Tab', 'PageUp', 'PageDown', 'Escape'], mod: true },
  { codes: ['Tab', 'F4', 'Escape'], alt: true },
  { codes: ['Space'], alt: true, shift: false },
  { codes: ['Delete'], mod: true, alt: true },
]

export const isReserved = (press: KeyPress, mac: boolean): boolean =>
  (mac ? ON_A_MAC : ELSEWHERE).some(
    ({ codes, mod = false, alt = false, shift = press.shiftKey }) =>
      codes.includes(press.code) &&
      modHeld(press, mac) === mod &&
      press.altKey === alt &&
      press.shiftKey === shift,
  )
