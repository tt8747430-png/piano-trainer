import { clefBarOf } from '@piano/music/notation'
import type { Extent, Sign, SignKind } from '../layout'
import { glyphBox, union } from './svg-glyphs'
import { staffOf, stavesIn } from './svg-staves'

const KINDS: readonly (readonly [SignKind, string])[] = [
  ['clef', 'clef'],
  ['key', 'keySig'],
  ['time', 'meterSig'],
]

export function signsOf(
  svg: SVGSVGElement,
  space: number,
  at: (box: Extent) => Extent,
  notesAt: (measure: number) => number,
): Sign[] {
  const signs: Sign[] = []
  for (const measure of svg.querySelectorAll('g.measure[id^="m-"]')) {
    const index = Number(measure.id.slice(2))
    if (Number.isNaN(index)) continue
    for (const group of stavesIn(measure)) {
      const staff = staffOf(group)
      if (!staff) continue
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
    }
  }
  return signs
}
