import { type Layer } from '@/entities/piece'
import type { Tick } from '@piano/music'
import { type Picked, type ScoreLayout } from '@piano/ui/score'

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
  const written = [...(layout.heads ?? []), ...(layout.rests ?? [])].filter((each) => {
    const middle = (each.left + each.right) / 2
    return middle >= bar.x && middle <= bar.x + bar.width
  })
  const staves = Object.entries(layout.staves).flatMap(([staff, lines]) => {
    if (!lines) return []
    const held = written.filter((each) => each.staff === staff)
    const top = Math.min(lines.top, ...held.map((each) => each.top))
    const bottom = Math.max(lines.bottom, ...held.map((each) => each.bottom))
    const middle = (lines.top + lines.bottom) / 2
    return [{ held, away: Math.max(top - y, y - bottom, 0), far: Math.abs(middle - y) }]
  })
  const nearest = staves.toSorted((a, b) => a.away - b.away || a.far - b.far)[0]
  const found = nearest?.held.toSorted(
    (a, b) => Math.abs((a.left + a.right) / 2 - x) - Math.abs((b.left + b.right) / 2 - x),
  )[0]
  return found ? { staff: found.staff, tick: found.tick } : null
}
