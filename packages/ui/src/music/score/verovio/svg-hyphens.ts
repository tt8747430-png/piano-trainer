import { numbers } from './svg-glyphs'
import { lettersIn } from './svg-letters'
import { linesOfWords } from './svg-words'

const ABOVE_BASELINE = 0.1
const BESIDE = 0.03
const SHORTEST = 0.6
const HYPHEN = { width: 0.25, height: 0.055, rise: 0.25 }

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

function hyphenAfter(syllable: Element, right: number) {
  const size = sizeOf(syllable)
  const mark = syllable.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'rect')
  const box = {
    x: right + 2 * BESIDE * size,
    y: attribute(syllable.querySelector('text'), 'y') - HYPHEN.rise * size,
    width: HYPHEN.width * size,
    height: HYPHEN.height * size,
  }
  for (const [name, value] of Object.entries(box))
    mark.setAttribute(name, String(Math.round(value)))
  mark.setAttribute('class', 'mark')
  syllable.append(mark)
}

export function fitHyphens(svg: SVGSVGElement, family: string) {
  const lettersOf = lettersIn(svg, family)
  if (!lettersOf) return
  for (const system of svg.querySelectorAll('g.system')) {
    for (const inOrder of linesOfWords(system)) {
      for (const [at, { syllable }] of inOrder.entries()) {
        const next = inOrder[at + 1]
        const [hyphen, ...more] = hyphensOf(syllable)
        const goesOn = !next && !hyphen && syllable.closest('g.verse.joined') !== null
        if (!goesOn && (!next || !hyphen || more.length > 0)) continue
        const letters = lettersOf(syllable)
        if (!letters) continue
        if (!next || !hyphen) {
          hyphenAfter(syllable, letters.right)
          continue
        }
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
