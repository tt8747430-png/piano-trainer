import type { KeyRange } from '@/shared/lib/music'
import type { KeyGeometry } from './keyboard-layout'

export interface ScrollMetrics {
  readonly scrollLeft: number
  readonly clientWidth: number
  readonly scrollWidth: number
}

interface ViewFrame {
  readonly left: number
  readonly width: number
}

const EDGE = 1e-6

export function viewFrame({ scrollLeft, clientWidth, scrollWidth }: ScrollMetrics): ViewFrame {
  if (scrollWidth <= clientWidth) return { left: 0, width: 1 }
  return { left: scrollLeft / scrollWidth, width: clientWidth / scrollWidth }
}

const within = ({ clientWidth, scrollWidth }: ScrollMetrics, left: number) =>
  Math.min(Math.max(0, scrollWidth - clientWidth), Math.max(0, left))

export const scrollToCentre = (metrics: ScrollMetrics, point: number): number =>
  within(metrics, point * metrics.scrollWidth - metrics.clientWidth / 2)

export function keysInView(keys: readonly KeyGeometry[], frame: ViewFrame): KeyRange | null {
  const from = frame.left * 100 - EDGE
  const to = (frame.left + frame.width) * 100 + EDGE
  const whites = keys.filter((key) => !key.black && key.left >= from && key.left + key.width <= to)
  const first = whites[0]
  const last = whites.at(-1)
  return first && last ? { from: first.midi, to: last.midi } : null
}

const MARGIN = 1

export function scrollToReveal(
  metrics: ScrollMetrics,
  span: { readonly left: number; readonly right: number },
): number | null {
  const { scrollLeft, clientWidth, scrollWidth } = metrics
  if (scrollWidth <= clientWidth) return null
  const margin = (MARGIN / 100) * scrollWidth
  const right = (span.right / 100) * scrollWidth
  const left = Math.max((span.left / 100) * scrollWidth, right - clientWidth + 2 * margin)
  const viewRight = scrollLeft + clientWidth
  if (left >= scrollLeft && right <= viewRight) return null
  return within(metrics, left < scrollLeft ? left - margin : right + margin - clientWidth)
}

export function scrollToShow(
  metrics: ScrollMetrics,
  span: { readonly left: number; readonly right: number },
): number {
  const { clientWidth, scrollWidth } = metrics
  const right = (span.right / 100) * scrollWidth
  if (right - (span.left / 100) * scrollWidth <= clientWidth)
    return scrollToCentre(metrics, (span.left + span.right) / 200)
  return within(metrics, right + (MARGIN / 100) * scrollWidth - clientWidth)
}

export function keepCentre(
  { scrollLeft, clientWidth, scrollWidth }: ScrollMetrics,
  nextWidth: number,
): number {
  const middle = (scrollLeft + clientWidth / 2) / scrollWidth
  return within(
    { scrollLeft, clientWidth, scrollWidth: nextWidth },
    middle * nextWidth - clientWidth / 2,
  )
}

export function onWhiteEdge(
  metrics: ScrollMetrics,
  keys: readonly KeyGeometry[],
  left: number,
): number {
  const end = Math.max(0, metrics.scrollWidth - metrics.clientWidth)
  if (left >= end) return end
  const edges = keys
    .filter((key) => !key.black)
    .map((key) => (key.left / 100) * metrics.scrollWidth)
  const nearest = edges.reduce(
    (best, edge) => (Math.abs(edge - left) < Math.abs(best - left) ? edge : best),
    0,
  )
  return within(metrics, nearest)
}
