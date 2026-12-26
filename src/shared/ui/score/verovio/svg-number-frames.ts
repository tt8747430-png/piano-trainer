import type { BarNumberLook } from '../bar-labels'

const SVG = 'http://www.w3.org/2000/svg'
const DIGIT = 0.52
const RISE = 0.7
const PAD = 0.22
const LINE = 0.06

export function frameBarNumbers(element: SVGSVGElement, frame: BarNumberLook['frame']) {
  if (frame === 'none') return
  for (const group of element.querySelectorAll('g.mNum')) {
    const text = group.querySelector('text')
    const said = group.textContent.trim()
    const sized = [...group.querySelectorAll('[font-size]')]
      .map((each) => Number.parseFloat(each.getAttribute('font-size') ?? ''))
      .filter((size) => size > 0)
    const size = sized.at(-1)
    if (!text || !said || size === undefined) continue
    const width = said.length * DIGIT * size
    const anchor = text.getAttribute('text-anchor')
    const x = Number(text.getAttribute('x') ?? 0)
    const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x
    const base = Number(text.getAttribute('y') ?? 0)
    const pad = PAD * size
    const shape = element.ownerDocument.createElementNS(SVG, frame === 'box' ? 'rect' : 'circle')
    const height = RISE * size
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
