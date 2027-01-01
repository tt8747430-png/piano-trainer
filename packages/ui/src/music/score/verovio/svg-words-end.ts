import { movedByHand } from './svg-dynamics-line'
import { numbers } from './svg-glyphs'
import { lettersIn } from './svg-letters'
import { linesOf, stavesIn } from './svg-staves'

export function keepWordsInLine(svg: SVGSVGElement, family: string) {
  const lettersOf = lettersIn(svg, family)
  if (!lettersOf) return
  for (const system of svg.querySelectorAll('g.system')) {
    const edges = linesOf(...stavesIn(system))
    if (!edges) continue
    for (const dir of system.querySelectorAll('g.dir')) {
      const word = movedByHand(dir) ? null : lettersOf(dir)
      if (!word) continue
      const over = Math.min(word.right - edges.right, word.left - edges.left)
      if (over <= 0) continue
      const [right = 0, down = 0] = numbers(dir.getAttribute('transform'))
      dir.setAttribute('transform', `translate(${right - Math.ceil(over)}, ${down})`)
    }
  }
}
