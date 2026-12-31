import { movedByHand } from './svg-dynamics-line'
import { numbers, staffSpace } from './svg-glyphs'
import { SVG } from './svg-namespace'

const LATER = '-later'
const LETTER_EMS = 0.62
const DIGIT_MIDDLE_EMS = 0.36
const LINE_GAP_SPACES = 0.35
const LINE_WIDTH_SPACES = 0.13
const APART_SPACES = 0.4
const MOST_ASIDE_SPACES = 1.2

interface FingerNumber {
  readonly element: Element
  readonly text: Element
  readonly x: number
  readonly y: number
  readonly half: number
  readonly middle: number
}

function numberIn(element: Element): FingerNumber | null {
  const text = element.querySelector('text')
  const [x] = numbers(text?.getAttribute('x') ?? null)
  const [y] = numbers(text?.getAttribute('y') ?? null)
  const [size] = numbers(text?.querySelector('tspan[font-size]')?.getAttribute('font-size') ?? null)
  if (!text || x === undefined || y === undefined || !size) return null
  const [ring] = numbers(element.querySelector('ellipse')?.getAttribute('rx') ?? null)
  return {
    element,
    text,
    x,
    y,
    half: ring ?? (text.textContent.trim().length * LETTER_EMS * size) / 2,
    middle: size * DIGIT_MIDDLE_EMS,
  }
}

function moveDown({ element, text, y }: FingerNumber, by: number) {
  if (by === 0) return
  text.setAttribute('y', String(Math.round(y + by)))
  const ring = element.querySelector('ellipse')
  const [cy] = numbers(ring?.getAttribute('cy') ?? null)
  if (cy !== undefined) ring?.setAttribute('cy', String(Math.round(cy + by)))
}

const chordOf = (id: string) => id.slice(0, id.lastIndexOf('-finger'))

function joinSubstitution(from: FingerNumber, to: FingerNumber, y: number, space: number) {
  const gap = LINE_GAP_SPACES * space
  const left = from.x + from.half + gap
  const right = to.x - to.half - gap
  if (right <= left) return
  const line = to.element.ownerDocument.createElementNS(SVG, 'path')
  const height = Math.round(y - to.middle)
  line.setAttribute('d', `M${Math.round(left)} ${height} L${Math.round(right)} ${height}`)
  line.setAttribute('stroke', 'currentColor')
  line.setAttribute('stroke-width', String(Math.round(LINE_WIDTH_SPACES * space)))
  to.element.append(line)
}

function levelSubstitutions(system: Element, space: number) {
  const fingers = [...system.querySelectorAll('g.fing')]
  const later = fingers.filter((each) => each.id.endsWith(LATER))
  for (const chord of new Set(later.map(({ id }) => chordOf(id)))) {
    const here = later.filter(({ id }) => chordOf(id) === chord)
    const first = fingers.filter(
      (each) => !each.id.endsWith(LATER) && chordOf(each.id) === chord && !movedByHand(each),
    )
    const pairs = here.flatMap((each) => {
      const source = first.find(({ id }) => `${id}${LATER}` === each.id)
      const from = source ? numberIn(source) : null
      const to = numberIn(each)
      return from && to ? [{ from, to }] : []
    })
    const outward = here[0]?.classList.contains('under') ? 1 : -1
    const shift = outward * Math.max(0, ...pairs.map(({ from, to }) => (to.y - from.y) * outward))
    for (const each of first) {
      const number = numberIn(each)
      if (number) moveDown(number, shift)
    }
    for (const { from, to } of pairs) {
      const y = from.y + shift
      moveDown(to, y - to.y)
      joinSubstitution(from, to, y, space)
    }
  }
}

function keepApart(system: Element, space: number) {
  const numbersHere = [...system.querySelectorAll('g.fing')]
    .filter((each) => !movedByHand(each))
    .flatMap((each) => numberIn(each) ?? [])
    .toSorted((a, b) => a.x - b.x)
  const placed: FingerNumber[] = []
  for (const number of numbersHere) {
    const beside = placed.filter(
      ({ x, y, middle }) => x < number.x && Math.abs(y - number.y) < 2 * middle,
    )
    const from = Math.max(...beside.map(({ x, half }) => x + half)) + APART_SPACES * space
    const aside = Math.min(from - (number.x - number.half), MOST_ASIDE_SPACES * space)
    if (aside <= 0 || !Number.isFinite(aside)) {
      placed.push(number)
      continue
    }
    const x = Math.round(number.x + aside)
    number.text.setAttribute('x', String(x))
    number.element.querySelector('ellipse')?.setAttribute('cx', String(x))
    placed.push({ ...number, x })
  }
}

export function drawFingerings(svg: SVGSVGElement) {
  for (const text of svg.querySelectorAll('g.fing.underlined text'))
    text.setAttribute('text-decoration', 'underline')
  const space = staffSpace(svg)
  for (const system of svg.querySelectorAll('g.system')) {
    keepApart(system, space)
    levelSubstitutions(system, space)
  }
}
