import { lettersIn } from './svg-letters'
import { svgElement } from './svg-namespace'
import { attribute, linesOfWords, sungSize } from './svg-words'

const ABOVE_BASELINE = 0.1
const BESIDE = 0.03
const SHORTEST = 0.6
const HYPHEN = { width: 0.25, height: 0.055, rise: 0.25 }
const EXTENDER = { gap: 0.05, shortest: 0.25 }

function marksOf(syllable: Element): { hyphens: Element[]; extenders: Element[] } {
  const baseline = attribute(syllable.querySelector('text'), 'y')
  const least = sungSize(syllable) * ABOVE_BASELINE
  const marks = [...syllable.querySelectorAll(':scope > rect')]
  const raised = (mark: Element) => baseline - attribute(mark, 'y') > least
  return { hyphens: marks.filter(raised), extenders: marks.filter((mark) => !raised(mark)) }
}

const span = (mark: Element, x: number, width: number) => {
  mark.setAttribute('x', String(Math.round(x)))
  mark.setAttribute('width', String(Math.round(width)))
}

function hyphenAfter(syllable: Element, right: number) {
  const size = sungSize(syllable)
  syllable.append(
    svgElement(syllable.ownerDocument, 'rect', {
      x: Math.round(right + 2 * BESIDE * size),
      y: Math.round(attribute(syllable.querySelector('text'), 'y') - HYPHEN.rise * size),
      width: Math.round(HYPHEN.width * size),
      height: Math.round(HYPHEN.height * size),
      class: 'mark',
    }),
  )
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
        const size = sungSize(syllable)
        for (const extender of extenders) startAfter(extender, letters.right, size)
        if (goesOn) hyphenAfter(syllable, letters.right)
        else if (next) spread(hyphens, letters.right, next.x, size)
      }
    }
  }
}
