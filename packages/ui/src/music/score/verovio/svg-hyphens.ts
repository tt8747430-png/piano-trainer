import { numbers } from './svg-glyphs'
import { lettersIn } from './svg-letters'
import { linesOfWords } from './svg-words'

const ABOVE_BASELINE = 0.1
const BESIDE = 0.03
const SHORTEST = 0.6
const HYPHEN = { width: 0.25, height: 0.055, rise: 0.25 }
const EXTENDER = { gap: 0.05, shortest: 0.25 }

const attribute = (element: Element | null | undefined, name: string) =>
  numbers(element?.getAttribute(name) ?? null)[0] ?? 0

const sizeOf = (syllable: Element) =>
  attribute([...syllable.querySelectorAll('tspan[font-size]')].at(-1), 'font-size')

function marksOf(syllable: Element): { hyphens: Element[]; extenders: Element[] } {
  const baseline = attribute(syllable.querySelector('text'), 'y')
  const least = sizeOf(syllable) * ABOVE_BASELINE
  const marks = [...syllable.querySelectorAll(':scope > rect')]
  const raised = (mark: Element) => baseline - attribute(mark, 'y') > least
  return { hyphens: marks.filter(raised), extenders: marks.filter((mark) => !raised(mark)) }
}

const span = (mark: Element, x: number, width: number) => {
  mark.setAttribute('x', String(Math.round(x)))
  mark.setAttribute('width', String(Math.round(width)))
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

function startAfter(extender: Element, letters: number, size: number) {
  const x = attribute(extender, 'x')
  const end = x + attribute(extender, 'width')
  const start = Math.max(x, letters + EXTENDER.gap * size)
  if (end - start < EXTENDER.shortest * size) extender.remove()
  else span(extender, start, end - start)
}

function spread(hyphens: readonly Element[], from: number, to: number, size: number) {
  const room = (to - from) / hyphens.length
  for (const [at, hyphen] of hyphens.entries()) {
    const width = attribute(hyphen, 'width')
    const fits = Math.min(width, room - 2 * BESIDE * size)
    const middle = from + ((to - from) * (at + 1)) / (hyphens.length + 1)
    if (fits < width * SHORTEST) hyphen.remove()
    else span(hyphen, middle - fits / 2, fits)
  }
}

export function fitHyphens(svg: SVGSVGElement, family: string) {
  const lettersOf = lettersIn(svg, family)
  if (!lettersOf) return
  for (const system of svg.querySelectorAll('g.system')) {
    for (const inOrder of linesOfWords(system)) {
      for (const [at, { syllable }] of inOrder.entries()) {
        const next = inOrder[at + 1]
        const { hyphens, extenders } = marksOf(syllable)
        const joined = syllable.closest('g.verse.joined') !== null
        const goesOn = !next && hyphens.length === 0 && joined
        if (!goesOn && hyphens.length === 0 && extenders.length === 0) continue
        const letters = lettersOf(syllable)
        if (!letters) continue
        const size = sizeOf(syllable)
        for (const extender of extenders) startAfter(extender, letters.right, size)
        if (goesOn) hyphenAfter(syllable, letters.right)
        else if (next) spread(hyphens, letters.right, next.x, size)
      }
    }
  }
}
