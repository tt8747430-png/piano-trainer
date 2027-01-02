import { numbers } from './svg-glyphs'
import { staffSpace } from './svg-staves'

const LEAST_SPACES = 4
const EVENTS = ['notehead', 'rest', 'mRest', 'mRpt', 'mRpt2', 'multiRpt', 'multiRest']
  .map((sign) => `g.${sign} use`)
  .join()

const pointsAcross = (hairpin: Element): readonly number[] =>
  [...hairpin.querySelectorAll('polyline')].flatMap((line) =>
    numbers(line.getAttribute('points')).filter((_, at) => at % 2 === 0),
  )

export const firstEvent = (system: Element): number =>
  Math.min(
    ...[...system.querySelectorAll(EVENTS)].flatMap((use) =>
      numbers(use.getAttribute('transform')).slice(0, 1),
    ),
  )

export function dropHairpinStubs(svg: SVGSVGElement) {
  const space = staffSpace(svg)
  for (const system of svg.querySelectorAll('g.system')) {
    const from = firstEvent(system)
    for (const hairpin of system.querySelectorAll('g.hairpin')) {
      const xs = pointsAcross(hairpin)
      const left = Math.min(...xs)
      if (left < from && Math.max(...xs) - left < LEAST_SPACES * space) hairpin.remove()
    }
  }
}
