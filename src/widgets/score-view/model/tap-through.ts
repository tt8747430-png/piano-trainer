import { CHOOSE_AT_HOOK } from '@/shared/ui/score'

const STILL_PX = 8

interface Place {
  readonly clientX: number
  readonly clientY: number
}

export const isTap = (start: Place, end: Place): boolean =>
  Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) <= STILL_PX

export function tapThrough({ clientX, clientY }: Place): void {
  document
    .elementsFromPoint(clientX, clientY)
    .find((element) => element instanceof HTMLElement && CHOOSE_AT_HOOK.read(element) !== null)
    ?.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX, clientY }),
    )
}
