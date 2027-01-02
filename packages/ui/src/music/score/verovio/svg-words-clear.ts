import { movedByHand } from './svg-dynamics-line'
import { numbers } from './svg-glyphs'
import { staffSpace } from './svg-staves'
import { lettersIn } from './svg-letters'

const ROOM = 0.5

export function keepWordsOffFingers(svg: SVGSVGElement, family: string) {
  const lettersOf = lettersIn(svg, family)
  if (!lettersOf) return
  const room = staffSpace(svg) * ROOM
  for (const system of svg.querySelectorAll('g.system')) {
    const fingers = [...system.querySelectorAll('g.fing')].flatMap((mark) => lettersOf(mark) ?? [])
    if (fingers.length === 0) continue
    for (const dir of system.querySelectorAll('g.dir')) {
      const word = movedByHand(dir) ? null : lettersOf(dir)
      if (!word) continue
      const near = fingers.filter(
        (finger) =>
          finger.left < word.right &&
          finger.right > word.left &&
          finger.top - room < word.bottom &&
          finger.bottom + room > word.top,
      )
      const [first] = near
      if (!first) continue
      const rises = word.top + word.bottom < first.top + first.bottom
      const shift = rises
        ? Math.min(...near.map((finger) => finger.top)) - room - word.bottom
        : Math.max(...near.map((finger) => finger.bottom)) + room - word.top
      const [right = 0, down = 0] = numbers(dir.getAttribute('transform'))
      dir.setAttribute('transform', `translate(${right}, ${Math.round(down + shift)})`)
    }
  }
}
