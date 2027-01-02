import { markOfId, staffOfClass, type StaffId } from '@piano/music/notation'
import { numbers } from './svg-glyphs'
import { lineIdOf } from './svg-line-pieces'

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

export function lineGap(staff: Element): number {
  const heights = [...staff.querySelectorAll(':scope > path')].flatMap((line) =>
    numbers(line.getAttribute('d')).slice(1, 2),
  )
  const [top, next] = [...new Set(heights)].toSorted((a, b) => a - b)
  return top === undefined || next === undefined ? 0 : next - top
}

export const staffSpace = (svg: Element): number =>
  Math.max(0, ...stavesIn(svg.querySelector('g.measure') ?? svg).map(lineGap))

const OSSIA = 'o-'

export const isOnOssia = (mark: Element): boolean => lineIdOf(mark).startsWith(OSSIA)

function staffNamedBy(mark: Element): Element | null {
  const id = lineIdOf(mark)
  const ossia = isOnOssia(mark)
  const staff = markOfId(ossia ? id.slice(OSSIA.length) : id)?.staff
  const system = mark.closest('g.system')
  if (!staff || !system) return null
  return ossia
    ? system.querySelector('g.oStaff')
    : (stavesIn(system).find((group) => staffOf(group) === staff) ?? null)
}

export function spaceOf(mark: Element): number {
  const staff = mark.closest('g.staff, g.oStaff') ?? staffNamedBy(mark)
  return (staff && lineGap(staff)) || staffSpace(mark.closest('svg') ?? mark)
}
