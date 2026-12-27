import { CHOOSE_AT_HOOK } from '@/shared/ui/score'

const STILL_PX = 8

interface Place {
  readonly clientX: number
  readonly clientY: number
}

export const isTap = (start: Place, end: Place): boolean =>
  Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) <= STILL_PX

interface Tap extends Place {
  readonly shiftKey: boolean
  readonly metaKey: boolean
  readonly ctrlKey: boolean
  readonly altKey: boolean
}

export function tapThrough(tap: Tap): void {
  const { clientX, clientY, shiftKey, metaKey, ctrlKey, altKey } = tap
  document
    .elementsFromPoint(clientX, clientY)
    .find((element) => element instanceof HTMLElement && CHOOSE_AT_HOOK.read(element) !== null)
    ?.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        detail: 1,
        clientX,
        clientY,
        shiftKey,
        metaKey,
        ctrlKey,
        altKey,
      }),
    )
}
