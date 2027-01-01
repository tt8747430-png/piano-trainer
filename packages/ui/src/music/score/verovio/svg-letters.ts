import { numbers } from './svg-glyphs'

const MEASURED_PX = 100
export const BEFORE_ANCHOR: Readonly<Record<string, number>> = { start: 0, middle: 0.5, end: 1 }

interface Letters {
  readonly left: number
  readonly right: number
  readonly top: number
  readonly bottom: number
}

export function namedFamily(document: Document, family: string): string {
  const root = getComputedStyle(document.documentElement)
  return family.replace(/var\((--[\w-]+)\)/g, (_, name: string) => root.getPropertyValue(name))
}

export function lettersIn(
  svg: SVGSVGElement,
  family: string,
): ((mark: Element) => Letters | null) | null {
  const canvas = svg.ownerDocument.createElement('canvas').getContext('2d')
  if (!canvas) return null
  const named = namedFamily(svg.ownerDocument, family)
  return (mark) => {
    const text = mark.querySelector('text')
    const [x] = numbers(text?.getAttribute('x') ?? null)
    const [y] = numbers(text?.getAttribute('y') ?? null)
    if (!text || x === undefined || y === undefined) return null
    let width = 0
    let above = 0
    let below = 0
    for (const run of text.querySelectorAll('tspan[font-size]')) {
      if (run.querySelector('tspan[font-size]')) continue
      const [size = 0] = numbers(run.getAttribute('font-size'))
      const look = (name: string) => run.closest(`[${name}]`)?.getAttribute(name) ?? 'normal'
      canvas.font = `${look('font-style')} ${look('font-weight')} ${MEASURED_PX}px ${named}`
      const said = canvas.measureText((run.textContent ?? '').trim())
      width += (said.width * size) / MEASURED_PX
      above = Math.max(above, (said.actualBoundingBoxAscent * size) / MEASURED_PX)
      below = Math.max(below, (said.actualBoundingBoxDescent * size) / MEASURED_PX)
    }
    const [right = 0, down = 0] = numbers(mark.getAttribute('transform'))
    const left =
      x + right - width * (BEFORE_ANCHOR[text.getAttribute('text-anchor') ?? 'start'] ?? 0)
    return { left, right: left + width, top: y + down - above, bottom: y + down + below }
  }
}
