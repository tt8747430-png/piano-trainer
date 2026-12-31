import { SVG } from './svg-namespace'
import { numbers, staffSpace } from './svg-glyphs'

const NOUGHT = /#E080-/
const WIDTH = 1.7
const THICK = 0.3

export function drawOpenTimes(svg: SVGSVGElement): void {
  const space = staffSpace(svg)
  for (const sign of svg.querySelectorAll('g.meterSig')) {
    const [figure, ...others] = sign.querySelectorAll('use')
    if (!figure || others.length > 0) continue
    const glyph = figure.getAttribute('xlink:href') ?? figure.getAttribute('href') ?? ''
    if (!NOUGHT.test(glyph)) continue
    const [x = 0, y = 0] = numbers(figure.getAttribute('transform'))
    const right = x + WIDTH * space
    const cross = svg.ownerDocument.createElementNS(SVG, 'path')
    cross.setAttribute(
      'd',
      `M${x} ${y - space}L${right} ${y + space}M${right} ${y - space}L${x} ${y + space}`,
    )
    cross.setAttribute('stroke', 'currentColor')
    cross.setAttribute('stroke-width', String(THICK * space))
    figure.setAttribute('visibility', 'hidden')
    figure.after(cross)
  }
}
