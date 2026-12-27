import { UNIT_DOT } from '@/shared/lib/music'

const LIFT = 0.05
const SVG = 'http://www.w3.org/2000/svg'

function part(words: string, dy: number, bold: boolean): SVGTSpanElement {
  const span = document.createElementNS(SVG, 'tspan')
  span.textContent = words
  span.setAttribute('dy', String(dy))
  if (bold) span.setAttribute('font-weight', 'bold')
  return span
}

export function drawUnitDots(svg: SVGSVGElement): void {
  for (const line of svg.querySelectorAll('g.tempo tspan[font-size]')) {
    const [first, ...rest] = (line.textContent ?? '').split(UNIT_DOT)
    if (rest.length === 0 || line.children.length > 0) continue
    const lift = Math.round(Number.parseFloat(line.getAttribute('font-size') ?? '0') * LIFT)
    line.replaceChildren(
      first ?? '',
      ...rest.flatMap((words) => [
        part('.', -lift, true),
        ...(words ? [part(words, lift, false)] : []),
      ]),
    )
  }
}
