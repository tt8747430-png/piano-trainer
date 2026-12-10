import type { Layer } from '@/features/score-editor'
import type { Tick } from '@/shared/lib/music'
import type { StaffId } from '@/shared/lib/notation'
import { spaceOf, type Picked, type ScoreLayout } from '@/shared/ui/score'

type NoteDrop = (x: number, y: number, element: HTMLElement) => boolean

const drops = new WeakMap<Element, NoteDrop>()

export function noteDropTarget(drop: NoteDrop) {
  return (element: Element | null) => {
    if (element) drops.set(element, drop)
  }
}

export function chooseNoteAt(x: number, y: number): boolean {
  for (const element of document.elementsFromPoint(x, y)) {
    const drop = drops.get(element)
    if (drop && element instanceof HTMLElement) return drop(x, y, element)
  }
  return false
}

export interface LassoBox {
  readonly left: number
  readonly top: number
  readonly right: number
  readonly bottom: number
}

export interface LassoHit {
  readonly tick: Tick
  readonly layer: Layer
}

type LassoPick = (box: LassoBox, element: HTMLElement) => readonly LassoHit[]

const lassoed = new Map<HTMLElement, LassoPick>()

export function lassoTarget(pick: LassoPick) {
  return (element: HTMLElement | null) => {
    if (!element) return
    lassoed.set(element, pick)
    return () => {
      lassoed.delete(element)
    }
  }
}

export function lassoHits(box: LassoBox): readonly LassoHit[] {
  return [...lassoed].flatMap(([element, pick]) => {
    const bounds = element.getBoundingClientRect()
    const apart =
      bounds.right < box.left ||
      bounds.left > box.right ||
      bounds.bottom < box.top ||
      bounds.top > box.bottom
    return apart ? [] : pick(box, element)
  })
}

export function nearestInBar(
  layout: ScoreLayout,
  bar: { readonly x: number; readonly width: number },
  x: number,
  y: number,
): Picked | null {
  const space = spaceOf(layout)
  const staves = Object.entries(layout.staves).flatMap(([staff, band]) =>
    band && y >= band.top - 3 * space && y <= band.bottom + 3 * space
      ? [{ staff: staff as StaffId, far: Math.abs((band.top + band.bottom) / 2 - y) }]
      : [],
  )
  const staff = staves.toSorted((a, b) => a.far - b.far)[0]?.staff
  if (!staff) return null
  const head = (layout.heads ?? [])
    .filter(
      (each) =>
        each.staff === staff &&
        (each.left + each.right) / 2 >= bar.x &&
        (each.left + each.right) / 2 <= bar.x + bar.width,
    )
    .toSorted(
      (a, b) => Math.abs((a.left + a.right) / 2 - x) - Math.abs((b.left + b.right) / 2 - x),
    )[0]
  return head ? { staff: head.staff, tick: head.tick } : null
}
