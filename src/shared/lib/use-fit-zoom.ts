import type { RefObject } from 'react'
import { useElementSize } from './use-element-size'

export const fitZoom = (room: number, drawn: number) =>
  room > 0 && drawn > room ? room / drawn : 1

export function useFitZoom(
  room: RefObject<HTMLElement | null>,
  drawn: RefObject<HTMLElement | null>,
): number {
  return fitZoom(useElementSize(room).width, useElementSize(drawn).width)
}
