import { staffOfClass, type StaffId } from '@piano/music/notation'
import { numbers } from './svg-glyphs'

interface StaffLines {
  readonly left: number
  readonly right: number
  readonly top: number
  readonly bottom: number
}

export const staffOf = (group: Element): StaffId | null =>
  [...group.classList].map(staffOfClass).find((staff) => staff !== null) ?? null

export const stavesIn = (group: Element | null): Element[] => [
  ...(group?.querySelectorAll('g.staff') ?? []),
]

export function linesOf(...staves: readonly Element[]): StaffLines | null {
  const points = staves
    .flatMap((staff) => [...staff.querySelectorAll(':scope > path')])
    .flatMap((line) => numbers(line.getAttribute('d')))
  const xs = points.filter((_, at) => at % 2 === 0)
  const ys = points.filter((_, at) => at % 2 === 1)
  return ys.length === 0
    ? null
    : {
        left: xs.reduce((least, x) => Math.min(least, x)),
        right: xs.reduce((most, x) => Math.max(most, x)),
        top: ys.reduce((least, y) => Math.min(least, y)),
        bottom: ys.reduce((most, y) => Math.max(most, y)),
      }
}
