import { markOfId, type StaffId } from '@piano/music/notation'
import { arcPoint, type Arc, type Extent } from '../layout'
import { numbers } from './svg-glyphs'
import { stemBox } from './svg-heads'
import { arcOf } from './svg-marks'
import { spaceOf, staffOf } from './svg-staves'
import { svgElement } from './svg-namespace'

const LATER = '-later'
const LETTER_EMS = 0.62
const DIGIT_MIDDLE_EMS = 0.36
const LINE_GAP_SPACES = 0.35
const LINE_WIDTH_SPACES = 0.13
const APART_SPACES = 0.4
const MOST_ASIDE_SPACES = 1.2
const CLEAR_SPACES = 0.5
const ASIDE_SPACES = 1 / 8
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

interface Across {
  readonly highest: number
  readonly lowest: number
  readonly upward: boolean
  readonly clear: number
}

type Obstacle = (number: FingerNumber) => Across | null

const overSlur =
  (arc: Arc, clear: number): Obstacle =>
  ({ x, half }) => {
    const [start, rise, fall, end] = arc
    const [from, to] = [Math.max(x - half, start.x), Math.min(x + half, end.x)]
    if (from > to) return null
    const heights = Array.from(
      { length: SLUR_STEPS + 1 },
      (_, step) =>
        arcPoint(arc, (from + ((to - from) * step) / SLUR_STEPS - start.x) / (end.x - start.x)).y,
    )
    return {
      highest: Math.min(...heights),
      lowest: Math.max(...heights),
      upward: rise.y + fall.y < start.y + end.y,
      clear,
    }
  }

const pastStem =
  ({ left, right, top, bottom }: Extent, aside: number): Obstacle =>
  ({ x, y, half, middle }) =>
    left < x + half + aside && right > x - half - aside
      ? { highest: top, lowest: bottom, upward: y - middle < (top + bottom) / 2, clear: 0 }
      : null

function shiftPast(column: readonly FingerNumber[], obstacle: Obstacle, gap: number): number {
  const met = column.flatMap((number) => {
    const across = obstacle(number)
    return across ? [{ ...across, top: number.y - 2 * number.middle, bottom: number.y }] : []
  })
  const hit = met.find(({ highest, lowest, upward, clear, top, bottom }) =>
    upward ? highest - clear < bottom && lowest > top : lowest + clear > top && highest < bottom,
  )
  if (!hit) return 0
  return Math.round(
    hit.upward
      ? Math.min(...met.map(({ highest, bottom }) => highest - gap - bottom))
      : Math.max(...met.map(({ lowest, top }) => lowest + gap - top)),
  )
}

const columnOf = (id: string) => chordOf(id).replace(/-[^-]*$/, '')

function keepClear(system: Element) {
  const fingers = [...system.querySelectorAll('g.fing')]
  const [any] = fingers
  if (!any) return
  const gap = CLEAR_SPACES * spaceOf(any)
  const stemsOn = new Map<StaffId | null, Obstacle[]>()
  for (const note of system.querySelectorAll('g.note, g.chord')) {
    const stem = stemBox(note)
    const staff = note.closest('g.staff')
    if (!stem || !staff) continue
    const on = staffOf(staff)
    stemsOn.set(on, [...(stemsOn.get(on) ?? []), pastStem(stem, ASIDE_SPACES * spaceOf(any))])
  }
  const slurs = [...system.querySelectorAll('g.slur')].flatMap((slur) => {
    const arc = arcOf(slur, (box) => box)
    return arc ? [overSlur(arc, gap - 1)] : []
  })
  for (const column of new Set(fingers.map(({ id }) => columnOf(id)))) {
    const here = fingers.filter(({ id }) => columnOf(id) === column)
    const stems = stemsOn.get(markOfId(here[0]?.id ?? '')?.staff ?? null) ?? []
    for (const obstacle of [...stems, ...slurs]) {
      const placed = here.flatMap((each) => numberIn(each) ?? [])
      const shift = shiftPast(placed, obstacle, gap)
      for (const number of placed) moveDown(number, shift)
    }
  }
}

export function drawFingerings(svg: SVGSVGElement) {
  for (const text of svg.querySelectorAll('g.fing.underlined text'))
    text.setAttribute('text-decoration', 'underline')
  for (const system of svg.querySelectorAll('g.system')) {
    keepApart(system)
    keepClear(system)
    levelSubstitutions(system)
  }
}
