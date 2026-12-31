import { SVG } from './svg-namespace'
import type { BarNumberLook } from '../bar-labels'
import { clearAbove } from '../clear-above'
import { arcOf, boxOf } from './svg-marks'
import { numbers, staffSpace } from './svg-glyphs'

const DIGIT = 0.52
const RISE = 0.7
const PAD = 0.22
const LINE = 0.06
const CLEARANCE = 0.25

interface PrintedNumber {
  readonly group: Element
  readonly text: Element
  readonly size: number
  readonly left: number
  readonly width: number
  readonly base: number
}

function printedNumber(group: Element): PrintedNumber | null {
  const text = group.querySelector('text')
  const said = group.textContent.trim()
  const size = [...group.querySelectorAll('[font-size]')]
    .map((each) => Number.parseFloat(each.getAttribute('font-size') ?? ''))
    .filter((each) => each > 0)
    .at(-1)
  if (!text || !said || size === undefined) return null
  const width = said.length * DIGIT * size
  const anchor = text.getAttribute('text-anchor')
  const x = Number(text.getAttribute('x') ?? 0)
  const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x
  return { group, text, size, left, width, base: Number(text.getAttribute('y') ?? 0) }
}

const printedNumbers = (element: SVGSVGElement): PrintedNumber[] =>
  [...element.querySelectorAll('g.mNum')].flatMap((group) => printedNumber(group) ?? [])

const curvesIn = (drawn: Element | null) =>
  [...(drawn?.querySelectorAll('g.slur, g.tie') ?? [])].flatMap((curve) => {
    const arc = arcOf(curve, (box) => box)
    if (!arc) return []
    const [xs, ys] = [arc.map(({ x }) => x), arc.map(({ y }) => y)]
    return [
      {
        left: Math.min(...xs),
        right: Math.max(...xs),
        top: Math.min(...ys),
        bottom: Math.max(...ys),
        arc,
      },
    ]
  })

export function placePassageNumbers(element: SVGSVGElement) {
  const space = staffSpace(element)
  for (const group of element.querySelectorAll('g[id^="bm-"][id$="-counted"]')) {
    const number = printedNumber(group)
    const measure = group.closest('g.measure')
    const staff = measure?.querySelector('g.staff')
    const [left, , right] = numbers(staff?.querySelector('path')?.getAttribute('d') ?? null)
    if (!number || !measure || !staff || left === undefined || right === undefined) continue
    const signs = [...staff.querySelectorAll('g.clef, g.keySig, g.meterSig')].flatMap(
      (sign) => boxOf(sign, space)?.right ?? [],
    )
    const middle = (Math.max(left, ...signs.filter((x) => x < (left + right) / 2)) + right) / 2
    const box = {
      left: middle - number.width / 2,
      right: middle + number.width / 2,
      height: RISE * number.size,
    }
    const columns = [
      ...measure.querySelectorAll('g.staff g.note, g.staff g.beam > polygon, g.staff g.artic'),
      ...measure.querySelectorAll('g.fermata, g.trill, g.mordent, g.turn, g.dynam, g.fing'),
    ].flatMap((drawn) => boxOf(drawn, space) ?? [])
    const base = clearAbove(
      { marks: curvesIn(measure.closest('g.system')), columns },
      box,
      number.base,
      CLEARANCE * number.size,
    )
    number.text.setAttribute('x', middle.toFixed(1))
    number.text.setAttribute('y', base.toFixed(1))
  }
}

export function liftBarNumbers(element: SVGSVGElement, frame: BarNumberLook['frame']) {
  for (const { group, text, size, left, width, base } of printedNumbers(element)) {
    const marks = curvesIn(group.closest('g.system'))
    const pad = frame === 'none' ? 0 : PAD * size
    const box = { left: left - pad, right: left + width + pad, height: RISE * size + 2 * pad }
    const bottom = clearAbove({ marks }, box, base + pad, CLEARANCE * size)
    text.setAttribute('y', (bottom - pad).toFixed(1))
  }
}

export function frameBarNumbers(element: SVGSVGElement, frame: BarNumberLook['frame']) {
  if (frame === 'none') return
  for (const { group, size, left, width, base } of printedNumbers(element)) {
    const pad = PAD * size
    const height = RISE * size
    const shape = element.ownerDocument.createElementNS(SVG, frame === 'box' ? 'rect' : 'circle')
    const sides =
      frame === 'box'
        ? {
            x: left - pad,
            y: base - height - pad,
            width: width + 2 * pad,
            height: height + 2 * pad,
          }
        : {
            cx: left + width / 2,
            cy: base - height / 2,
            r: Math.hypot(width, height) / 2 + pad / 2,
          }
    for (const [name, value] of Object.entries(sides)) shape.setAttribute(name, value.toFixed(1))
    shape.setAttribute('style', 'fill: none')
    shape.setAttribute('stroke', 'currentColor')
    shape.setAttribute('stroke-width', (LINE * size).toFixed(1))
    group.append(shape)
  }
}
