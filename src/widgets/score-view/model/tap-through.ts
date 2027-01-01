import { followDrag } from '@piano/ui/lib'
import type { PointerEvent as Press } from 'react'
import { CHOOSE_AT_HOOK } from '@piano/ui'

const STILL_PX = 8

interface Place {
  readonly clientX: number
  readonly clientY: number
}

export const isTap = (start: Place, end: Place): boolean =>
  Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) <= STILL_PX

export function leftToScroll(
  down: Press,
  chosen: boolean,
  onTap: (ended: PointerEvent) => void = () => undefined,
): boolean {
  if (chosen || down.pointerType !== 'touch') return false
  const { clientX, clientY } = down
  followDrag(
    down,
    () => undefined,
    (ended) => {
      if (isTap({ clientX, clientY }, ended)) onTap(ended)
    },
  )
  return true
}

interface Tap extends Place {
  readonly shiftKey: boolean
  readonly metaKey: boolean
  readonly ctrlKey: boolean
  readonly altKey: boolean
}

function passOn(tap: Tap, type: 'click' | 'dblclick'): void {
  const { clientX, clientY, shiftKey, metaKey, ctrlKey, altKey } = tap
  document
    .elementsFromPoint(clientX, clientY)
    .find((element) => element instanceof HTMLElement && CHOOSE_AT_HOOK.read(element) !== null)
    ?.dispatchEvent(
      new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        detail: type === 'click' ? 1 : 2,
        clientX,
        clientY,
        shiftKey,
        metaKey,
        ctrlKey,
        altKey,
      }),
    )
}

export const tapThrough = (tap: Tap): void => passOn(tap, 'click')

export const doubleTapThrough = (tap: Tap): void => passOn(tap, 'dblclick')

export const SIGNS_BESIDE_NOTES = [
  'rest-target',
  'tuplet-target',
  'syllable-target',
  'bar-mark-target',
  'barline-target',
]
  .map((slot) => `[data-slot=${slot}]`)
  .join(',')
const SIGNS = `[data-slot=mark-target],[data-slot=chord-target],${SIGNS_BESIDE_NOTES}`

export function tapUnder(ended: PointerEvent): void {
  const sign = document
    .elementsFromPoint(ended.clientX, ended.clientY)
    .find((element) => element.matches(SIGNS))
  if (!sign) return tapThrough(ended)
  sign.dispatchEvent(new PointerEvent('pointerdown', ended))
  sign.dispatchEvent(new PointerEvent('pointerup', ended))
  sign.dispatchEvent(new MouseEvent('click', ended))
}
