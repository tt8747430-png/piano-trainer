import { markOfId } from '@piano/music/notation'
import type { Extent } from '../layout'
import { beamAcross } from './svg-beams'
import { glyphBox, isSign, numbers, runsOf, signsWidth, sizeOf } from './svg-glyphs'
import { lettersIn } from './svg-letters'
import { lineIdOf } from './svg-line-pieces'
import { isOnOssia, lineGap, linesOf, spaceOf, staffOf, staffSpace, stavesIn } from './svg-staves'

const GROUP_GAP_SPACES = 16
const HAIRPIN_TO_BASELINE_SPACES = 0.45
const HALF_HAIRPIN_SPACES = 0.75
const WORDS_REACH_SPACES = 3
const WORD_TO_HAIRPIN_SPACES = 0.7
const LEAST_HAIRPIN_SPACES = 4
const WORD_AFTER_START_SPACES = 6
const DYNAMIC_TO_HAIRPIN_SPACES = 0.4
const SHORTEST_HAIRPIN_SPACES = 1.5
const DYNAMIC_WIDTH_SPACES = 3
const BEAM_TO_DYNAMIC_SPACES = 0.5

interface DynamicMark {
  readonly left: number
  readonly right: number
  readonly baseline: number
}

function dynamicsLineShifts(
  marks: readonly DynamicMark[],
  space: number,
  above: boolean,
): readonly number[] {
  const outermost = above ? Math.min : Math.max
  const order = marks
    .map((_, at) => at)
    .sort((a, b) => (marks[a]?.left ?? 0) - (marks[b]?.left ?? 0))
  const shifts = marks.map(() => 0)
  let group: number[] = []
  const settle = () => {
    const line = outermost(...group.map((at) => marks[at]?.baseline ?? 0))
    for (const at of group) shifts[at] = line - (marks[at]?.baseline ?? line)
    group = []
  }
  let reach = -Infinity
  for (const at of order) {
    const mark = marks[at]
    if (!mark) continue
    if (group.length > 0 && mark.left - reach > GROUP_GAP_SPACES * space) settle()
    group.push(at)
    reach = Math.max(reach, mark.right)
  }
  if (group.length > 0) settle()
  return shifts
}

interface Placed extends DynamicMark {
  readonly element: Element
}

function placedDynamic(element: Element): Placed | null {
  const use = element.querySelector('use')
  const text = element.querySelector('text')
  const [x, y] = use
    ? numbers(use.getAttribute('transform'))
    : [Number(text?.getAttribute('x')), Number(text?.getAttribute('y'))]
  if (x === undefined || y === undefined || !Number.isFinite(x) || !Number.isFinite(y)) return null
  return { element, left: x, right: x, baseline: y }
}

function placedHairpin(element: Element, space: number): Placed | null {
  const points = numbers(element.querySelector('polyline')?.getAttribute('points') ?? null)
  const xs = points.filter((_, at) => at % 2 === 0)
  const ys = points.filter((_, at) => at % 2 === 1)
  if (xs.length < 2 || ys.length < 2) return null
  const mid = (Math.min(...ys) + Math.max(...ys)) / 2
  return {
    element,
    left: Math.min(...xs),
    right: Math.max(...xs),
    baseline: mid + HAIRPIN_TO_BASELINE_SPACES * space,
  }
}

export const movedByHand = (element: Element) =>
  element.hasAttribute('data-vo') || element.hasAttribute('data-ho')

function shiftDown(element: Element, shift: number, along = 0) {
  if (shift !== 0 || along !== 0)
    element.setAttribute('transform', `translate(${Math.round(along)}, ${Math.round(shift)})`)
}

function opensUnder(hairpin: Placed, word: Word, line: readonly Placed[], space: number): boolean {
  return (
    hairpin.element.matches('.hairpin') &&
    !hairpin.element.querySelector('circle, ellipse') &&
    hairpin.left - word.left <= space &&
    word.left - hairpin.left <= WORD_AFTER_START_SPACES * space &&
    hairpin.right - word.right >= (WORD_TO_HAIRPIN_SPACES + LEAST_HAIRPIN_SPACES) * space &&
    hairpin.baseline < word.baseline &&
    word.top - hairpin.baseline < WORDS_REACH_SPACES * space &&
    !line.some(
      (mark) =>
        mark !== hairpin &&
        mark.left < word.right + space &&
        mark.right > word.left - DYNAMIC_WIDTH_SPACES * space,
    )
  )
}

function drawHairpin(hairpin: Placed, left: number, right: number): Placed {
  const scale = (right - left) / (hairpin.right - hairpin.left)
  for (const line of hairpin.element.querySelectorAll('polyline')) {
    const points = numbers(line.getAttribute('points')).map((value, at) =>
      at % 2 === 0 ? Math.round(left + (value - hairpin.left) * scale) : value,
    )
    line.setAttribute('points', points.join(' '))
  }
  return { ...hairpin, left, right }
}

type Lettering = (mark: Element) => Extent | null

const dynamicLettering = (svg: SVGSVGElement): Lettering => {
  const lettersOf = lettersIn(svg, 'var(--font-score)')
  return (mark) => {
    if (!mark.matches('.dynam')) return null
    return mark.querySelector('text')
      ? (lettersOf?.(mark) ?? null)
      : glyphBox(mark.querySelector('use'))
  }
}

const moveAlong = (text: Element, by: number) =>
  text.setAttribute('x', String(Math.round(Number(text.getAttribute('x')) + by)))

function keepDynamicsInLine(system: Element, boxOf: Lettering) {
  const edges = linesOf(...stavesIn(system))
  if (!edges) return
  for (const dynamic of system.querySelectorAll('g.dynam')) {
    const text = dynamic.querySelector('text')
    const box = text && !movedByHand(dynamic) ? boxOf(dynamic) : null
    if (!text || !box) continue
    const over = Math.min(box.right - edges.right, box.left - edges.left)
    if (over > 0) moveAlong(text, -Math.ceil(over))
  }
}

function keepDynamicsApart(band: readonly Placed[], boxOf: Lettering, space: number) {
  let reach = -Infinity
  for (const mark of band.toSorted((a, b) => a.left - b.left)) {
    const box = boxOf(mark.element)
    if (!box) continue
    const text = mark.element.querySelector('text')
    const short = reach + DYNAMIC_TO_HAIRPIN_SPACES * space - box.left
    const along = text && short > 0 ? Math.round(short) : 0
    if (text && along > 0) moveAlong(text, along)
    reach = Math.max(reach, box.right + along)
  }
}

function closeLastSigns(svg: SVGSVGElement) {
  for (const sign of svg.querySelectorAll('g.dynam tspan[letter-spacing]')) {
    const text = sign.closest('text')
    const runs = text ? runsOf(text) : []
    const after = runs.slice(runs.indexOf(sign) + 1).map((run) => run.textContent)
    if (/^\s*(\)|$)/.test(after.join(''))) sign.removeAttribute('letter-spacing')
  }
}

const signIn = (text: Element): Element | undefined => runsOf(text).find(isSign)

const halfOf = (sign: Element): number => signsWidth(sign.textContent.trim(), sizeOf(sign)) / 2

function centreDynamicsOnBeats(svg: SVGSVGElement) {
  for (const text of svg.querySelectorAll('g.dynam text[text-anchor="middle"]')) {
    const runs = runsOf(text)
    const sign = signIn(text)
    if (!sign) continue
    const at = runs.indexOf(sign)
    const saysWords = (run: Element) => /\p{L}/u.test(run.textContent)
    const before = runs.slice(0, at).some(saysWords)
    const after = runs.slice(at + 1).some(saysWords)
    if (before === after) continue
    const half = halfOf(sign)
    text.setAttribute('text-anchor', after ? 'start' : 'end')
    moveAlong(text, after ? -half : half)
  }
}

export function beatOf(text: Element): number | null {
  const sign = signIn(text)
  const x = Number(text.getAttribute('x'))
  if (!sign || !Number.isFinite(x)) return null
  const anchor = text.getAttribute('text-anchor')
  return anchor === 'start' ? x + halfOf(sign) : anchor === 'end' ? x - halfOf(sign) : x
}

function behindDynamic<Word extends Placed>(
  word: Word,
  line: readonly Placed[],
  boxOf: Lettering,
  space: number,
): { readonly word: Word; readonly along: number; readonly dynamic?: Placed } {
  for (const dynamic of line) {
    const box = boxOf(dynamic.element)
    if (!box || word.left > box.right || word.left < box.left - space) continue
    const along = box.right + DYNAMIC_TO_HAIRPIN_SPACES * space - word.left
    return { word: { ...word, left: word.left + along, right: word.right + along }, along, dynamic }
  }
  return { word, along: 0 }
}

function clearOf(letters: readonly Extent[], mark: Placed, space: number): Placed {
  if (!mark.element.matches('.hairpin') || mark.element.querySelector('circle, ellipse'))
    return mark
  const gap = DYNAMIC_TO_HAIRPIN_SPACES * space
  const inside = (x: number) => letters.find((box) => box.left - gap < x && x < box.right + gap)
  const start = inside(mark.left)
  const end = inside(mark.right)
  const left = start ? start.right + gap : mark.left
  const right = end ? end.left - gap : mark.right
  return (start || end) && right - left >= SHORTEST_HAIRPIN_SPACES * space
    ? drawHairpin(mark, left, right)
    : mark
}

function besideHairpin(box: Extent, hairpin: Placed, shift: number, space: number): boolean {
  const middle = hairpin.baseline + shift - HAIRPIN_TO_BASELINE_SPACES * space
  const half = HALF_HAIRPIN_SPACES * space
  return box.top < middle + half && box.bottom > middle - half
}

function sinkUnderBeams(box: Extent | null, beams: readonly Element[], space: number): number {
  if (!box) return 0
  const touched = beams
    .map((beam) => beamAcross(beam, box.left, box.right))
    .filter((beam) => beam.top < box.bottom && beam.bottom > box.top)
  return Math.max(
    0,
    ...touched.map((beam) => beam.bottom + BEAM_TO_DYNAMIC_SPACES * space - box.top),
  )
}

interface Band {
  readonly above: boolean
  readonly space: number
  readonly marks: readonly Placed[]
}

function bandsOf(system: Element, marks: readonly Placed[]): Band[] {
  const staves = stavesIn(system.querySelector('g.measure')).flatMap((group) => {
    const lines = linesOf(group)
    return lines ? [{ ...lines, staff: staffOf(group), space: lineGap(group) }] : []
  })
  const bands = new Map<string, Band>()
  for (const mark of marks) {
    if (isOnOssia(mark.element)) {
      bands.set(lineIdOf(mark.element), {
        above: false,
        space: spaceOf(mark.element),
        marks: [mark],
      })
      continue
    }
    const own = markOfId(lineIdOf(mark.element))?.staff
    const named = staves.find(({ staff }) => own !== undefined && staff === own)
    const staff = named ?? staves.findLast(({ bottom }) => bottom < mark.baseline)
    if (!staff) continue
    const above = mark.baseline < staff.top
    const key = `${staves.indexOf(staff)} ${above}`
    bands.set(key, {
      above,
      space: staff.space || staffSpace(system),
      marks: [...(bands.get(key)?.marks ?? []), mark],
    })
  }
  return [...bands.values()]
}

interface Word extends Placed {
  readonly top: number
  readonly bottom: number
}

function wordsIn(system: Element, lettersOf: Lettering): Word[] {
  return [...system.querySelectorAll('g.dir')].flatMap((element) => {
    const box = movedByHand(element) ? null : lettersOf(element)
    const [baseline] = numbers(element.querySelector('text')?.getAttribute('y') ?? null)
    return box && baseline !== undefined ? [{ element, baseline, ...box }] : []
  })
}

export function alignDynamicsLines(svg: SVGSVGElement, wordsFamily: string) {
  const boxOf = dynamicLettering(svg)
  const wordsOf = lettersIn(svg, wordsFamily)
  const space = staffSpace(svg)
  closeLastSigns(svg)
  centreDynamicsOnBeats(svg)
  if (space <= 0 || !wordsOf) return
  for (const system of svg.querySelectorAll('g.system')) {
    keepDynamicsInLine(system, boxOf)
    const marks = [
      ...[...system.querySelectorAll('g.dynam')].map(placedDynamic),
      ...[...system.querySelectorAll('g.hairpin')].map((each) => placedHairpin(each, space)),
    ].filter((mark) => mark !== null)
    const moved = marks.flatMap(({ element }) =>
      movedByHand(element) ? (boxOf(element) ?? []) : [],
    )
    const words = wordsIn(system, wordsOf)
    const beams = [...system.querySelectorAll('g.beam')]
    for (const band of bandsOf(
      system,
      marks.filter(({ element }) => !movedByHand(element)),
    ))
      alignBand(band, { boxOf, moved, words, beams })
  }
}

interface Around {
  readonly boxOf: Lettering
  readonly moved: readonly Extent[]
  readonly words: readonly Word[]
  readonly beams: readonly Element[]
}

function alignBand({ above, space, marks }: Band, { boxOf, moved, words, beams }: Around) {
  keepDynamicsApart(marks, boxOf, space)
  const sunk = marks.map(({ element }) =>
    above ? 0 : sinkUnderBeams(boxOf(element), beams, space),
  )
  const shifts = dynamicsLineShifts(
    marks.map((mark, at) => ({ ...mark, baseline: mark.baseline + (sunk[at] ?? 0) })),
    space,
    above,
  ).map((shift, at) => shift + (sunk[at] ?? 0))
  const letters = marks.flatMap(({ element }) => boxOf(element) ?? [])
  const placed = marks.map((mark, at) => {
    const beside = moved.filter((box) => besideHairpin(box, mark, shifts[at] ?? 0, space))
    return clearOf([...letters, ...beside], mark, space)
  })
  const rightOf = new Map(placed.map((mark) => [mark, boxOf(mark.element)?.right ?? mark.right]))
  placed.forEach(({ element }, at) => shiftDown(element, shifts[at] ?? 0))
  for (const word of words) {
    const { word: behind, along, dynamic } = behindDynamic(word, placed, boxOf, space)
    const others = placed.filter((mark) => mark !== dynamic)
    const opened = placed.findIndex((mark) => opensUnder(mark, behind, others, space))
    const hairpin = placed[opened]
    if (hairpin) {
      drawHairpin(hairpin, behind.right + WORD_TO_HAIRPIN_SPACES * space, hairpin.right)
      shiftDown(word.element, hairpin.baseline + (shifts[opened] ?? 0) - word.baseline, along)
      continue
    }
    const over = placed.flatMap((mark, at) =>
      mark.left < word.right &&
      (rightOf.get(mark) ?? mark.right) > word.left &&
      mark.baseline < word.bottom &&
      word.top - mark.baseline < WORDS_REACH_SPACES * space
        ? [shifts[at] ?? 0]
        : [],
    )
    shiftDown(word.element, Math.max(0, ...over))
  }
}
