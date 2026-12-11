import { isOneOf } from '@/shared/lib'
import { ON_THE_NOTE, type CurveSide } from '@/shared/lib/music'
import {
  BAR_MARK_KINDS,
  isStaffId,
  noteId,
  TUPLET_COUNTS,
  type BarMarkKind,
  type StaffId,
  type TupletCount,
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
    const [, measure, kind] = group.id.split('-')
    const ink = boxOf(group, space)
    const index = Number(measure)
    if (!isBarMarkKind(kind) || Number.isNaN(index) || !ink) return []
    const [dx = 0, dy = 0] = numbers(group.getAttribute('transform'))
    const box = {
      left: ink.left + dx,
      right: ink.right + dx,
      top: ink.top + dy,
      bottom: ink.bottom + dy,
    }
    return [{ measure: index, kind, ...at(box) }]
  })
}

const isTupletCount = isOneOf<TupletCount>(TUPLET_COUNTS)

const EVENT_ID = /^[ncrh]-[a-z0-9]+-(\d+)/

export function tupletsOf(
  svg: SVGSVGElement,
  space: number,
  at: (box: Extent) => Extent,
): Tupleted[] {
  return [...svg.querySelectorAll('g[id^="tu-"]')].flatMap((group): Tupleted[] => {
    const [, staff, , tick, num] = group.id.split('-')
    const box = union(
      [...group.querySelectorAll(':scope > g.tupletNum, :scope > g.tupletBracket')].map((part) =>
        boxOf(part, space),
      ),
    )
    const ticks = [...group.querySelectorAll('[id]')].flatMap((part) => {
      const found = EVENT_ID.exec(part.id)?.[1]
      return found === undefined ? [] : [Number(found)]
    })
    const from = Number(tick)
    const count = Number(num)
    if (!isStaffId(staff) || !isTupletCount(count) || Number.isNaN(from) || !box) return []
    return [{ staff, from, last: Math.max(from, ...ticks), num: count, ...at(box) }]
  })
}
