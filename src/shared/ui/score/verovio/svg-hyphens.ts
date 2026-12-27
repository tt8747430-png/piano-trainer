import { numbers } from './svg-glyphs'
import { lettersIn } from './svg-letters'

const ABOVE_BASELINE = 0.1
const BESIDE = 0.03
const SHORTEST = 0.6

const attribute = (element: Element | null | undefined, name: string) =>
  numbers(element?.getAttribute(name) ?? null)[0] ?? 0

const sizeOf = (syllable: Element) =>
  attribute([...syllable.querySelectorAll('tspan[font-size]')].at(-1), 'font-size')

function hyphensOf(syllable: Element): Element[] {
  const baseline = attribute(syllable.querySelector('text'), 'y')
  const least = sizeOf(syllable) * ABOVE_BASELINE
  return [...syllable.querySelectorAll(':scope > rect')].filter(
    (mark) => baseline - attribute(mark, 'y') > least,
  )
}

export function fitHyphens(svg: SVGSVGElement, family: string) {
  const lettersOf = lettersIn(svg, family)
  if (!lettersOf) return
  for (const system of svg.querySelectorAll('g.system')) {
    const lines = new Map<number, { syllable: Element; x: number }[]>()
    for (const syllable of system.querySelectorAll('g.syl')) {
      const text = syllable.querySelector('text')
      const y = attribute(text, 'y')
      const line = lines.get(y) ?? []
      line.push({ syllable, x: attribute(text, 'x') })
      lines.set(y, line)
    }
    for (const line of lines.values()) {
      const inOrder = line.toSorted((a, b) => a.x - b.x)
      for (const [at, { syllable }] of inOrder.entries()) {
        const next = inOrder[at + 1]
        const [hyphen, ...more] = hyphensOf(syllable)
        if (!next || !hyphen || more.length > 0) continue
        const letters = lettersOf(syllable)
        if (!letters) continue
        const room = next.x - letters.right
        const width = attribute(hyphen, 'width')
        const fits = Math.min(width, room - 2 * BESIDE * sizeOf(syllable))
        if (fits < width * SHORTEST) {
          hyphen.remove()
          continue
        }
        hyphen.setAttribute('width', String(Math.round(fits)))
        hyphen.setAttribute('x', String(Math.round(letters.right + (room - fits) / 2)))
      }
    }
  }
}
