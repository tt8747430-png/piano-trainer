import { svgElement } from './svg-namespace'
import { SMUFL, type SmuflName } from '../../smufl'
import { glyphCode, numbers } from './svg-glyphs'

const ACCENT_ABOVE = 'E4A0'
const ACCENT_WIDTH = 347

const GLYPHS: Readonly<Record<'stress' | 'unstress' | 'portato', readonly [SmuflName, SmuflName]>> =
  {
    stress: ['articStressAbove', 'articStressBelow'],
    unstress: ['articUnstressAbove', 'articUnstressBelow'],
    portato: ['articTenutoStaccatoAbove', 'articTenutoStaccatoBelow'],
  }

export function drawArticulations(svg: SVGSVGElement) {
  for (const kind of ['stress', 'unstress', 'portato'] as const)
    for (const artic of svg.querySelectorAll(`g.artic[id$="-${kind}"]`)) {
      const use = artic.querySelector('use')
      if (!use) continue
      const [x = 0, y = 0, scale = 1] = numbers(use.getAttribute('transform'))
      const [above, below] = GLYPHS[kind]
      const glyph = SMUFL[glyphCode(use) === ACCENT_ABOVE ? above : below]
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
