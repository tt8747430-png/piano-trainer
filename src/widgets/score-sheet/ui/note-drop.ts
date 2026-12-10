import type { Layer } from '@/features/score-editor'
import type { Tick } from '@/shared/lib/music'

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
