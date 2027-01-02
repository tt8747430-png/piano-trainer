import { svgElement } from './svg-namespace'
import { glyphHref, numbers } from './svg-glyphs'
import { spaceOf } from './svg-staves'

const NOUGHT = /#E080-/
const WIDTH = 1.7
const THICK = 0.3

export function drawOpenTimes(svg: SVGSVGElement): void {
  for (const sign of svg.querySelectorAll('g.meterSig')) {
    const [figure, ...others] = sign.querySelectorAll('use')
    if (!figure || others.length > 0) continue
    if (!NOUGHT.test(glyphHref(figure))) continue
    const [x = 0, y = 0] = numbers(figure.getAttribute('transform'))
    const space = spaceOf(sign)
    const right = x + WIDTH * space
    figure.setAttribute('visibility', 'hidden')
    figure.after(
      svgElement(svg.ownerDocument, 'path', {
        d: `M${x} ${y - space}L${right} ${y + space}M${right} ${y - space}L${x} ${y + space}`,
        stroke: 'currentColor',
        'stroke-width': THICK * space,
      }),
    )
  }
}
