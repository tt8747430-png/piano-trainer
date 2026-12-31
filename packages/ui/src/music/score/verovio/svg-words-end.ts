import { movedByHand } from './svg-dynamics-line'
import { numbers } from './svg-glyphs'
import { lettersIn } from './svg-letters'

export function lineEdges(
  system: Element,
): { readonly start: number; readonly end: number } | null {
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
  const lettersOf = lettersIn(svg, family)
  if (!lettersOf) return
  for (const system of svg.querySelectorAll('g.system')) {
    const edges = lineEdges(system)
    if (!edges) continue
    for (const dir of system.querySelectorAll('g.dir')) {
      const word = movedByHand(dir) ? null : lettersOf(dir)
      if (!word) continue
      const over = Math.min(word.right - edges.end, word.left - edges.start)
      if (over <= 0) continue
      const [right = 0, down = 0] = numbers(dir.getAttribute('transform'))
      dir.setAttribute('transform', `translate(${right - Math.ceil(over)}, ${down})`)
    }
  }
}
