import { isOneOf } from '../../../lib/is-one-of'
import { ON_THE_NOTE, type CurveSide } from '@piano/music'
import {
  BAR_MARK_KINDS,
  markOfId,
  TUPLET_PREFIX,
  tupletOfId,
  type BarMarkKind,
  type StaffId,
} from '@piano/music/notation'
import type { Arc, BarMarked, Extent, Marked, Tupleted } from '../layout'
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

function rectOf(rect: Element): Extent {
  const [left = 0, top = 0, width = 0, height = 0] = ['x', 'y', 'width', 'height'].map((name) =>
    Number(rect.getAttribute(name)),
  )
  return { left, right: left + width, top, bottom: top + height }
}

function dotOf(dot: Element): Extent {
  const [x = 0, y = 0, rx = 0, ry = 0] = ['cx', 'cy', 'rx', 'ry'].map((name) =>
    Number(dot.getAttribute(name)),
  )
  return { left: x - rx, right: x + rx, top: y - ry, bottom: y + ry }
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

export function arcOf(group: Element, at: (box: Extent) => Extent): Arc | null {
  const values = numbers(group.querySelector('path')?.getAttribute('d') ?? null)
  const [a, b, c, d] = [0, 2, 4, 6].map((i) => {
    const x = values[i]
    const y = values[i + 1]
    if (x === undefined || y === undefined) return undefined
    const placed = at({ left: x, right: x, top: y, bottom: y })
    return { x: placed.left, y: placed.top }
  })
  return a && b && c && d ? [a, b, c, d] : null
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

function sideOfNote(mark: Element, space: number, box: Extent): CurveSide | null {
  const head = mark.closest('g.note, g.chord')?.querySelector('.notehead')
  const at = head ? boxOf(head, space) : null
  if (!at) return null
  return box.top + box.bottom < at.top + at.bottom ? 'above' : 'below'
}

export function boxOf(group: Element, space: number): Extent | null {
  return union([
    ...[...group.querySelectorAll('use')].map((use) => glyphBox(use, space)),
    ...[...group.querySelectorAll('text')].map(wordsOf),
    ...[...group.querySelectorAll('path, polyline, polygon')].map(inkOf),
    ...[...group.querySelectorAll('rect')].map(rectOf),
    ...[...group.querySelectorAll('g.dots ellipse')].map(dotOf),
  ])
}

function drawnWith(group: Element, at: (box: Extent) => Extent): (box: Extent) => Extent {
  const transform = group.getAttribute('transform')
  if (transform?.startsWith('rotate(-90')) {
    const [, x = 0, y = 0] = numbers(transform)
    return ({ left, right, top, bottom }) =>
      at({ left: x + top - y, right: x + bottom - y, top: y + x - right, bottom: y + x - left })
  }
  const [dx = 0, dy = 0] = numbers(transform)
  return ({ left, right, top, bottom }) =>
    at({ left: left + dx, right: right + dx, top: top + dy, bottom: bottom + dy })
}

const PEDAL_ID = /^ped-(-?\d+)$/
const pedalTick = (id: string): number | null => {
  const tick = PEDAL_ID.exec(id)?.[1]
  return tick === undefined ? null : Number(tick)
}

export function marksOf(
  svg: SVGSVGElement,
  space: number,
  at: (box: Extent) => Extent,
  lowest: StaffId | undefined,
): Marked[] {
  return [...svg.querySelectorAll('g[id^="k-"], g[id^="ped-"]')].flatMap((group): Marked[] => {
    const pedalAt = pedalTick(group.id)
    const mark =
      pedalAt === null
        ? markOfId(group.id)
        : lowest && { staff: lowest, tick: pedalAt, kind: 'pedal' }
    const box = boxOf(group, space)
    if (!mark || !box) return []
    const { staff, tick } = mark
    const [kind = '', to] = mark.kind.split('_')
    const drawnAt = drawnWith(group, at)
    const placed = drawnAt(box)
    const ends = endsOf(group)
    const arc = kind === 'slur' ? arcOf(group, drawnAt) : null
    const heightOf = (y: number) =>
      drawnAt({ left: box.left, right: box.left, top: y, bottom: y }).top
    const curve =
      (kind === 'slur' || /^tie\d*$/.test(kind)) && ends
        ? sideOf(group, ends)
        : ON_THE_NOTE.some((each) => each === kind)
          ? sideOfNote(group, space, box)
          : null
    return [
      {
        id: group.id,
        staff,
        tick,
        kind,
        ...(to === undefined ? {} : { to: Number(to) }),
        ...placed,
        ...(ends ? { ends: { start: heightOf(ends.start), end: heightOf(ends.end) } } : {}),
        ...(curve ? { curve } : {}),
        ...(arc ? { arc } : {}),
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
    const box = boxOf(group, space)
    const index = Number(measure)
    if (!isBarMarkKind(kind) || Number.isNaN(index) || Number.isNaN(nth) || !box) return []
    return [{ measure: index, kind, ...(nth > 0 ? { nth } : {}), ...drawnWith(group, at)(box) }]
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
