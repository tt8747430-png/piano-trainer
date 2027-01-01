import { svgElement } from './svg-namespace'
import { SMUFL, type SmuflName } from '../../smufl'
import { numbers } from './svg-glyphs'

const ACCENT_ABOVE = 'E4A0'
const ACCENT_WIDTH = 347

const GLYPHS: Readonly<Record<'stress' | 'unstress', readonly [SmuflName, SmuflName]>> = {
  stress: ['articStressAbove', 'articStressBelow'],
  unstress: ['articUnstressAbove', 'articUnstressBelow'],
}

export function drawStresses(svg: SVGSVGElement) {
  for (const kind of ['stress', 'unstress'] as const)
    for (const artic of svg.querySelectorAll(`g.artic[id$="-${kind}"]`)) {
      const use = artic.querySelector('use')
      if (!use) continue
      const href = use.getAttribute('xlink:href') ?? use.getAttribute('href') ?? ''
      const [x = 0, y = 0, scale = 1] = numbers(use.getAttribute('transform'))
      const [above, below] = GLYPHS[kind]
      const glyph = SMUFL[href.includes(ACCENT_ABOVE) ? above : below]
      const left = x + (scale * (ACCENT_WIDTH - glyph.advance)) / 2
      use.replaceWith(
        svgElement(svg.ownerDocument, 'path', {
          d: glyph.d,
          fill: 'currentColor',
          transform: `translate(${left} ${y}) scale(${scale} ${-scale})`,
        }),
      )
    }
}
