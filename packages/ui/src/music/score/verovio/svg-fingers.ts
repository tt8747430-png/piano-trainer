import { arcPoint, type Arc } from '../layout'
import { numbers } from './svg-glyphs'
import { arcOf } from './svg-marks'
import { spaceOf } from './svg-staves'
import { svgElement } from './svg-namespace'

const LATER = '-later'
const LETTER_EMS = 0.62
const DIGIT_MIDDLE_EMS = 0.36
const LINE_GAP_SPACES = 0.35
const LINE_WIDTH_SPACES = 0.13
const APART_SPACES = 0.4
const MOST_ASIDE_SPACES = 1.2
const OFF_SLUR_SPACES = 0.5
const SLUR_STEPS = 4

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

function joinSubstitution(from: FingerNumber, to: FingerNumber, y: number) {
  const space = spaceOf(to.element)
  const gap = LINE_GAP_SPACES * space
  const left = from.x + from.half + gap
  const right = to.x - to.half - gap
  if (right <= left) return
  const height = Math.round(y - to.middle)
  to.element.append(
    svgElement(to.element.ownerDocument, 'path', {
      d: `M${Math.round(left)} ${height} L${Math.round(right)} ${height}`,
      stroke: 'currentColor',
      'stroke-width': Math.round(LINE_WIDTH_SPACES * space),
    }),
  )
}

function levelSubstitutions(system: Element) {
  const fingers = [...system.querySelectorAll('g.fing')]
  const later = fingers.filter((each) => each.id.endsWith(LATER))
  for (const chord of new Set(later.map(({ id }) => chordOf(id)))) {
    const here = later.filter(({ id }) => chordOf(id) === chord)
    const first = fingers.filter((each) => !each.id.endsWith(LATER) && chordOf(each.id) === chord)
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
      joinSubstitution(from, to, y)
    }
  }
}

function keepApart(system: Element) {
  const numbersHere = [...system.querySelectorAll('g.fing')]
    .flatMap((each) => numberIn(each) ?? [])
    .toSorted((a, b) => a.x - b.x)
  const placed: FingerNumber[] = []
  for (const number of numbersHere) {
    const beside = placed.filter(
      ({ x, y, middle }) => x < number.x && Math.abs(y - number.y) < 2 * middle,
    )
    const from =
      Math.max(...beside.map(({ x, half }) => x + half)) + APART_SPACES * spaceOf(number.element)
    const aside = Math.min(
      from - (number.x - number.half),
      MOST_ASIDE_SPACES * spaceOf(number.element),
    )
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

function heightsOver(arc: Arc, left: number, right: number): readonly number[] {
  const [start, , , end] = arc
  const [from, to] = [Math.max(left, start.x), Math.min(right, end.x)]
  if (from > to) return []
  return Array.from(
    { length: SLUR_STEPS + 1 },
    (_, step) =>
      arcPoint(arc, (from + ((to - from) * step) / SLUR_STEPS - start.x) / (end.x - start.x)).y,
  )
}

function shiftPastSlur(chord: readonly FingerNumber[], arc: Arc, gap: number): number {
  const [start, rise, fall, end] = arc
  const arched = rise.y + fall.y < start.y + end.y
  const numbersHere = chord.map(({ x, y, half, middle }) => {
    const heights = heightsOver(arc, x - half, x + half)
    return {
      top: y - 2 * middle,
      bottom: y,
      highest: Math.min(...heights),
      lowest: Math.max(...heights),
    }
  })
  if (!numbersHere.some((each) => each.highest < each.bottom && each.lowest > each.top)) return 0
  return arched
    ? Math.min(...numbersHere.map(({ highest, bottom }) => highest - gap - bottom))
    : Math.max(...numbersHere.map(({ lowest, top }) => lowest + gap - top))
}

function keepOffSlurs(system: Element) {
  const arcs = [...system.querySelectorAll('g.slur')].flatMap((slur) => {
    const arc = arcOf(slur, (box) => box)
    return arc ? [arc] : []
  })
  if (arcs.length === 0) return
  const fingers = [...system.querySelectorAll('g.fing')]
  for (const chord of new Set(fingers.map(({ id }) => chordOf(id)))) {
    const here = fingers.filter((each) => chordOf(each.id) === chord)
    for (const arc of arcs) {
      const placed = here.flatMap((each) => numberIn(each) ?? [])
      const [first] = placed
      if (!first) break
      const shift = shiftPastSlur(placed, arc, OFF_SLUR_SPACES * spaceOf(first.element))
      for (const number of placed) moveDown(number, shift)
    }
  }
}

export function drawFingerings(svg: SVGSVGElement) {
  for (const text of svg.querySelectorAll('g.fing.underlined text'))
    text.setAttribute('text-decoration', 'underline')
  for (const system of svg.querySelectorAll('g.system')) {
    keepApart(system)
    keepOffSlurs(system)
    levelSubstitutions(system)
  }
}
