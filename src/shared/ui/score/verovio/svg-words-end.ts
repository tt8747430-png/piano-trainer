import { movedByHand } from './svg-dynamics-line'
import { numbers } from './svg-glyphs'

const MEASURED_PX = 100
const BEFORE_ANCHOR: Readonly<Record<string, number>> = { start: 0, middle: 0.5, end: 1 }

function lettersMeasure(document: Document): CanvasRenderingContext2D | null {
  return document.createElement('canvas').getContext('2d')
}

function namedFamily(document: Document, family: string): string {
  const root = getComputedStyle(document.documentElement)
  return family.replace(/var\((--[\w-]+)\)/g, (_, name: string) => root.getPropertyValue(name))
}

function lineEdges(system: Element): { readonly start: number; readonly end: number } | null {
  const xs = [...system.querySelectorAll('g.measure > g.staff > path')].flatMap((line) =>
    numbers(line.getAttribute('d')).filter((_, at) => at % 2 === 0),
  )
  return xs.length === 0
    ? null
    : {
        start: xs.reduce((least, x) => Math.min(least, x)),
        end: xs.reduce((most, x) => Math.max(most, x)),
      }
}

export function keepWordsInLine(svg: SVGSVGElement, family: string) {
  const letters = lettersMeasure(svg.ownerDocument)
  if (!letters) return
  const named = namedFamily(svg.ownerDocument, family)
  const widthOf = (text: Element): number =>
    [...text.querySelectorAll('tspan[font-size]')]
      .filter((run) => !run.querySelector('tspan[font-size]'))
      .reduce((width, run) => {
        const [size = 0] = numbers(run.getAttribute('font-size'))
        const look = (name: string) => run.closest(`[${name}]`)?.getAttribute(name) ?? 'normal'
        letters.font = `${look('font-style')} ${look('font-weight')} ${MEASURED_PX}px ${named}`
        const said = (run.textContent ?? '').trim()
        return width + (letters.measureText(said).width * size) / MEASURED_PX
      }, 0)
  for (const system of svg.querySelectorAll('g.system')) {
    const edges = lineEdges(system)
    if (!edges) continue
    for (const dir of system.querySelectorAll('g.dir')) {
      const text = dir.querySelector('text')
      const [x] = numbers(text?.getAttribute('x') ?? null)
      if (!text || x === undefined || movedByHand(dir)) continue
      const width = widthOf(text)
      const start = x - width * (BEFORE_ANCHOR[text.getAttribute('text-anchor') ?? 'start'] ?? 0)
      const over = Math.min(start + width - edges.end, start - edges.start)
      if (over <= 0) continue
      const [, down = 0] = numbers(dir.getAttribute('transform'))
      dir.setAttribute('transform', `translate(${-Math.ceil(over)}, ${down})`)
    }
  }
}
