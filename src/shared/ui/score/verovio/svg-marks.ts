import { isStaffId, type StaffId } from '@/shared/lib/notation'
import type { Extent, Marked } from '../layout'
import { glyphBox, numbers, textBox, union } from './svg-glyphs'

function inkOf(path: Element): Extent | null {
  const values = numbers(path.getAttribute(path.tagName === 'path' ? 'd' : 'points'))
  const xs = values.filter((_, i) => i % 2 === 0)
  const ys = values.filter((_, i) => i % 2 === 1)
  if (xs.length === 0 || ys.length === 0) return null
  return {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys),
  }
}

function wordsOf(text: Element): Extent | null {
  const box = textBox(text, 'start')
  if (!box) return null
  const anchor = text.getAttribute('text-anchor')
  const width = box.right - box.left
  const shift = anchor === 'middle' ? width / 2 : anchor === 'end' ? width : 0
  return { ...box, left: box.left - shift, right: box.right - shift }
}

function boxOf(group: Element, space: number): Extent | null {
  return union([
    ...[...group.querySelectorAll('use')].map((use) => glyphBox(use, space)),
    ...[...group.querySelectorAll('text')].map(wordsOf),
    ...[...group.querySelectorAll('path, polyline, polygon')].map(inkOf),
  ])
}

export function marksOf(
  svg: SVGSVGElement,
  space: number,
  at: (box: Extent) => Extent,
  lowest: StaffId | undefined,
): Marked[] {
  return [...svg.querySelectorAll('g[id^="k-"], g[id^="ped-"]')].flatMap((group): Marked[] => {
    const parts = group.id.split('-')
    const pedal = parts[0] === 'ped'
    const staff = pedal ? lowest : parts[1]
    const tick = Number(pedal ? parts[1] : parts[2])
    const kind = pedal ? 'pedal' : parts.slice(3).join('-')
    const box = boxOf(group, space)
    if (!isStaffId(staff) || Number.isNaN(tick) || !kind || !box) return []
    return [{ id: group.id, staff, tick, kind, ...at(box) }]
  })
}
