import type { KeyGeometry } from '../../lib/keyboard-layout'

export interface ScrollMetrics {
  readonly scrollLeft: number
  readonly clientWidth: number
  readonly scrollWidth: number
}

const within = ({ clientWidth, scrollWidth }: ScrollMetrics, left: number) =>
  Math.min(Math.max(0, scrollWidth - clientWidth), Math.max(0, left))

export const scrollToCentre = (metrics: ScrollMetrics, point: number): number =>
  within(metrics, point * metrics.scrollWidth - metrics.clientWidth / 2)

const MARGIN = 1
const ROUNDING_PX = 1

export function scrollToReveal(
  metrics: ScrollMetrics,
  span: { readonly left: number; readonly right: number },
): number | null {
  const { scrollLeft, clientWidth, scrollWidth } = metrics
  if (scrollWidth <= clientWidth) return null
  const right = (span.right / 100) * scrollWidth
  const spare = clientWidth - (right - (span.left / 100) * scrollWidth)
  const wanted = (MARGIN / 100) * scrollWidth
  const margin = spare < -ROUNDING_PX ? wanted : Math.min(wanted, Math.max(0, spare / 2))
  const left = Math.max((span.left / 100) * scrollWidth, right - clientWidth + 2 * margin)
  const viewRight = scrollLeft + clientWidth
  if (left >= scrollLeft - ROUNDING_PX && right <= viewRight + ROUNDING_PX) return null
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
  next: ScrollMetrics,
): number {
  return scrollToCentre(next, (scrollLeft + clientWidth / 2) / scrollWidth)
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
