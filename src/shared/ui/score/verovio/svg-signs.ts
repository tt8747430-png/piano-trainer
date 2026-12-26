import { clefBarOf, type StaffId } from '@/shared/lib/notation'
import type { Extent, Sign, SignKind } from '../layout'
import { glyphBox, union } from './svg-glyphs'

const KINDS: readonly (readonly [SignKind, string])[] = [
  ['clef', 'clef'],
  ['key', 'keySig'],
  ['time', 'meterSig'],
]

export function signsOf(
  svg: SVGSVGElement,
  space: number,
  at: (box: Extent) => Extent,
  staves: readonly StaffId[],
  notesAt: (measure: number) => number,
): Sign[] {
  const signs: Sign[] = []
  for (const measure of svg.querySelectorAll('g.measure[id^="m-"]')) {
    const index = Number(measure.id.slice(2))
    if (Number.isNaN(index)) continue
    const groups = [...measure.children].filter((child) => child.classList.contains('staff'))
    groups.forEach((group, number) => {
      const staff = staves[number]
      if (!staff) return
      const found = KINDS.flatMap(([kind, name]) =>
        [...group.querySelectorAll(`g.${name}`)].flatMap((sign) => {
          const box = union([...sign.querySelectorAll('use')].map((use) => glyphBox(use, space)))
          if (!box) return []
          const changed = clefBarOf(sign.id)
          return [{ kind, staff, measure: changed ?? index, change: changed !== null, ...at(box) }]
        }),
      )
      signs.push(
        ...found
          .filter((sign) => sign.change || sign.left < notesAt(index))
          .sort((a, b) => a.left - b.left)
          .map(({ change: _, ...sign }) => sign),
      )
    })
  }
  return signs
}
