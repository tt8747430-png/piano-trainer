import { isOneOf } from '@/shared/lib'
import { ON_THE_NOTE, type CurveSide } from '@/shared/lib/music'
import {
  BAR_MARK_KINDS,
  isStaffId,
  noteId,
  TUPLET_PREFIX,
  tupletOfId,
  type BarMarkKind,
  type StaffId,
} from '@/shared/lib/notation'
import type { BarMarked, Extent, Marked, Tupleted } from '../layout'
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

function pointsOf(group: Element): readonly (readonly [number, number])[] {
  return [...group.querySelectorAll('path, polyline, polygon')].flatMap((path) => {
    const values = numbers(path.getAttribute(path.tagName === 'path' ? 'd' : 'points'))
    return values.flatMap((x, i): (readonly [number, number])[] => {
      const y = values[i + 1]
      return i % 2 === 0 && y !== undefined ? [[x, y]] : []
    })
  })
}

function heightAt(points: readonly (readonly [number, number])[], x: number): number | undefined {
  const near = points.filter(([at]) => Math.abs(at - x) < 1)
  return near.length === 0 ? undefined : near.reduce((sum, [, y]) => sum + y, 0) / near.length
}

function endsOf(group: Element): { readonly start: number; readonly end: number } | null {
  const points = pointsOf(group)
  if (points.length === 0) return null
  const xs = points.map(([x]) => x)
  const start = heightAt(points, Math.min(...xs))
  const end = heightAt(points, Math.max(...xs))
  return start === undefined || end === undefined ? null : { start, end }
}

function middleOf(group: Element): { readonly x: number; readonly y: number } | null {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = numbers(
    group.querySelector('path')?.getAttribute('d') ?? null,
  )
  if (x0 === undefined || y0 === undefined || x1 === undefined || y1 === undefined) return null
  if (x2 === undefined || y2 === undefined || x3 === undefined || y3 === undefined) return null
  return { x: (x0 + 3 * x1 + 3 * x2 + x3) / 8, y: (y0 + 3 * y1 + 3 * y2 + y3) / 8 }
}

function sideOf(
  group: Element,
  ends: { readonly start: number; readonly end: number },
): CurveSide | null {
  const points = pointsOf(group)
  const xs = points.map(([x]) => x)
  const left = Math.min(...xs) + 1
  const right = Math.max(...xs) - 1
  const inner = points.filter(([x]) => x > left && x < right)
  if (inner.length === 0) return null
  const arc = inner.reduce((sum, [, y]) => sum + y, 0) / inner.length
  return arc < (ends.start + ends.end) / 2 ? 'above' : 'below'
}

function sideOfNote(
  svg: SVGSVGElement,
  space: number,
  staff: StaffId,
  tick: number,
  layer: number,
  box: Extent,
): CurveSide | null {
  const head = svg.querySelector(`#${noteId(staff, tick, layer, 0)} .notehead`)
  const at = head ? boxOf(head, space) : null
  if (!at) return null
  return box.top + box.bottom < at.top + at.bottom ? 'above' : 'below'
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
    const layer = Number(parts[3])
    const kind = pedal ? 'pedal' : parts.slice(4).join('-')
    const box = boxOf(group, space)
    if (!isStaffId(staff) || Number.isNaN(tick) || !kind || !box) return []
    const placed = at(box)
    const ends = endsOf(group)
    const middle = kind === 'slur' ? middleOf(group) : null
    const on = middle
      ? at({ left: middle.x, right: middle.x, top: middle.y, bottom: middle.y })
      : null
    const heightOf = (y: number) => at({ left: box.left, right: box.left, top: y, bottom: y }).top
    const curve =
      (kind === 'slur' || /^tie\d+$/.test(kind)) && ends
        ? sideOf(group, ends)
        : ON_THE_NOTE.some((each) => each === kind)
          ? sideOfNote(svg, space, staff, tick, layer, box)
          : null
    return [
      {
        id: group.id,
        staff,
        tick,
        kind,
        ...placed,
        ...(ends ? { ends: { start: heightOf(ends.start), end: heightOf(ends.end) } } : {}),
        ...(curve ? { curve } : {}),
        ...(on ? { middle: { x: on.left, y: on.top } } : {}),
      },
    ]
  })
}

const isBarMarkKind = isOneOf<BarMarkKind>(BAR_MARK_KINDS)

export function barMarksOf(
  svg: SVGSVGElement,
  space: number,
  at: (box: Extent) => Extent,
): BarMarked[] {
  return [...svg.querySelectorAll('g[id^="bm-"]')].flatMap((group): BarMarked[] => {
    const [, measure, kind, written = '0'] = group.id.split('-')
    const nth = Number(written)
    const ink = boxOf(group, space)
    const index = Number(measure)
    if (!isBarMarkKind(kind) || Number.isNaN(index) || Number.isNaN(nth) || !ink) return []
    const [dx = 0, dy = 0] = numbers(group.getAttribute('transform'))
    const box = {
      left: ink.left + dx,
      right: ink.right + dx,
      top: ink.top + dy,
      bottom: ink.bottom + dy,
    }
    return [{ measure: index, kind, ...(nth > 0 ? { nth } : {}), ...at(box) }]
  })
}

const EVENT_ID = /^[ncrh]-[a-z0-9]+-(\d+)/

export function tupletsOf(
  svg: SVGSVGElement,
  space: number,
  at: (box: Extent) => Extent,
): Tupleted[] {
  return [...svg.querySelectorAll(`g[id^="${TUPLET_PREFIX}-"]`)].flatMap((group): Tupleted[] => {
    const tuplet = tupletOfId(group.id)
    const box = union(
      [...group.querySelectorAll(':scope > g.tupletNum, :scope > g.tupletBracket')].map((part) =>
        boxOf(part, space),
      ),
    )
    const ticks = [...group.querySelectorAll('[id]')].flatMap((part) => {
      const found = EVENT_ID.exec(part.id)?.[1]
      return found === undefined ? [] : [Number(found)]
    })
    if (!tuplet || !box) return []
    const { staff, tick, num } = tuplet
    return [{ staff, from: tick, last: Math.max(tick, ...ticks), num, ...at(box) }]
  })
}
