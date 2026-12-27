import { numbers, staffSpace } from './svg-glyphs'
import { movedByHand } from './svg-dynamics-line'

const PEDAL_DOWN = 'E650'
const WIDTH_SPACES = { down: 4.1, up: 1.8 } as const
const MOST_NUDGE_SPACES = 2
const FULL_SIZE = 0.72

interface PedalSign {
  readonly use: Element
  readonly x: number
  readonly y: number
  readonly right: number
}

interface PedalMark {
  readonly signs: readonly PedalSign[]
  readonly left: number
  readonly right: number
  readonly y: number
}

function pedalMark(element: Element, space: number): PedalMark | null {
  const signs = [...element.querySelectorAll('use')].flatMap((use): PedalSign[] => {
    const [x, y, scale = FULL_SIZE] = numbers(use.getAttribute('transform'))
    if (x === undefined || y === undefined) return []
    const name = (use.getAttribute('href') ?? use.getAttribute('xlink:href') ?? '').slice(1, 5)
    const width = name === PEDAL_DOWN ? WIDTH_SPACES.down : WIDTH_SPACES.up
    return [{ use, x, y, right: x + (width * space * scale) / FULL_SIZE }]
  })
  const [first] = signs
  if (!first) return null
  return {
    signs,
    left: Math.min(...signs.map((sign) => sign.x)),
    right: Math.max(...signs.map((sign) => sign.right)),
    y: first.y,
  }
}

function place({ signs }: PedalMark, right: number, y: number) {
  for (const { use, x } of signs) {
    const transform = use.getAttribute('transform') ?? ''
    use.setAttribute(
      'transform',
      transform.replace(/translate\([^)]*\)/, `translate(${Math.round(x + right)}, ${y})`),
    )
  }
}

export function alignPedalMarks(svg: SVGSVGElement) {
  const space = staffSpace(svg)
  if (space <= 0) return
  for (const system of svg.querySelectorAll('g.system')) {
    const marks = [...system.querySelectorAll('g.pedal')]
      .filter((element) => !movedByHand(element))
      .flatMap((element) => pedalMark(element, space) ?? [])
      .toSorted((a, b) => a.left - b.left)
    const line = Math.max(...marks.map((mark) => mark.y))
    let reach = -Infinity
    for (const mark of marks) {
      const nudge = Math.max(0, reach - mark.left)
      const right = nudge <= MOST_NUDGE_SPACES * space ? nudge : 0
      place(mark, right, line)
      reach = mark.right + right
    }
  }
}
