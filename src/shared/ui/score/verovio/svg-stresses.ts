import { SMUFL, type SmuflName } from '@/shared/ui/smufl'
import { numbers } from './svg-glyphs'

const SVG = 'http://www.w3.org/2000/svg'
const ACCENT_ABOVE = 'E4A0'

const GLYPHS: Readonly<Record<'stress' | 'unstress', readonly [SmuflName, SmuflName]>> = {
  stress: ['articStressAbove', 'articStressBelow'],
  unstress: ['articUnstressAbove', 'articUnstressBelow'],
}

function widthOf(svg: SVGSVGElement, href: string): number {
  const symbol = svg.querySelector(`symbol[id="${href.replace(/^#/, '')}"] path`)
  const xs = numbers(symbol?.getAttribute('d') ?? null).filter((_, i) => i % 2 === 0)
  return xs.length > 0 ? Math.max(...xs) - Math.min(...xs) : 0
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
      const left = x + (scale * (widthOf(svg, href) - glyph.advance)) / 2
      const path = svg.ownerDocument.createElementNS(SVG, 'path')
      path.setAttribute('d', glyph.d)
      path.setAttribute('fill', 'currentColor')
      path.setAttribute('transform', `translate(${left} ${y}) scale(${scale} ${-scale})`)
      use.replaceWith(path)
    }
}
