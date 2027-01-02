import { isSign, numbers, runsOf, saidIn, signRunWidth, signsHeight, sizeOf } from './svg-glyphs'

const MEASURED_PX = 100
const SLANTED = '.dir, .dynam'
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
    const text = mark.matches('text') ? mark : mark.querySelector('text')
    const [x] = numbers(text?.getAttribute('x') ?? null)
    const [y] = numbers(text?.getAttribute('y') ?? null)
    if (!text || x === undefined || y === undefined) return null
    let width = 0
    let above = 0
    let below = 0
    for (const { run, said } of saidIn(runsOf(text))) {
      const size = sizeOf(run)
      if (isSign(run)) {
        const height = signsHeight(said.trim(), size)
        width += signRunWidth(run)
        above = Math.max(above, height.above)
        below = Math.max(below, height.below)
        continue
      }
      const look = (name: string, usual: string) =>
        run.closest(`[${name}]`)?.getAttribute(name) ?? usual
      const style = look('font-style', mark.matches(SLANTED) ? 'italic' : 'normal')
      canvas.font = `${style} ${look('font-weight', 'normal')} ${MEASURED_PX}px ${named}`
      const measured = canvas.measureText(said)
      width += (measured.width * size) / MEASURED_PX
      above = Math.max(above, (measured.actualBoundingBoxAscent * size) / MEASURED_PX)
      below = Math.max(below, (measured.actualBoundingBoxDescent * size) / MEASURED_PX)
    }
    const [right = 0, down = 0] = numbers(mark.getAttribute('transform'))
    const left =
      x + right - width * (BEFORE_ANCHOR[text.getAttribute('text-anchor') ?? 'start'] ?? 0)
    return { left, right: left + width, top: y + down - above, bottom: y + down + below }
  }
}
