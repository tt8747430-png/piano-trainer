import { beamAcross } from './svg-beams'
import { glyphBox, numbers, signsWidth, staffSpace, textBox } from './svg-glyphs'
import { linesOf, stavesIn } from './svg-staves'

const GROUP_GAP_SPACES = 16
const HAIRPIN_TO_BASELINE_SPACES = 0.45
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

function dynamicsLineShifts(marks: readonly DynamicMark[], space: number): readonly number[] {
  const order = marks
    .map((_, at) => at)
    .sort((a, b) => (marks[a]?.left ?? 0) - (marks[b]?.left ?? 0))
  const shifts = marks.map(() => 0)
  let group: number[] = []
  const settle = () => {
    const line = Math.max(...group.map((at) => marks[at]?.baseline ?? 0))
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

function opensUnder(
  hairpin: Placed,
  word: Placed & { readonly top: number },
  line: readonly Placed[],
  space: number,
): boolean {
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

function letterBox({ element }: Placed, space: number) {
  if (!element.matches('.dynam')) return null
  const text = element.querySelector('text')
  if (!text) return glyphBox(element.querySelector('use'), space)
  const anchor = text.getAttribute('text-anchor')
  const box = textBox(text, anchor === 'end' ? 'end' : 'start')
  if (!box || anchor !== 'middle') return box
  const half = (box.right - box.left) / 2
  return { ...box, left: box.left - half, right: box.right - half }
}

function keepDynamicsApart(band: readonly Placed[], space: number) {
  let reach = -Infinity
  for (const mark of band.toSorted((a, b) => a.left - b.left)) {
    const box = letterBox(mark, space)
    if (!box) continue
    const text = mark.element.querySelector('text')
    const short = reach + DYNAMIC_TO_HAIRPIN_SPACES * space - box.left
    const along = text && short > 0 ? Math.round(short) : 0
    if (text && along > 0) text.setAttribute('x', String(Number(text.getAttribute('x')) + along))
    reach = Math.max(reach, box.right + along)
  }
}

function closeBrackets(svg: SVGSVGElement) {
  for (const letter of svg.querySelectorAll('g.dynam tspan[letter-spacing]')) {
    const text = letter.closest('text')?.textContent.replace(/\s+/g, '') ?? ''
    if (text.includes(`${letter.textContent.trim()})`)) letter.removeAttribute('letter-spacing')
  }
}

function centreDynamicsOnBeats(svg: SVGSVGElement) {
  for (const text of svg.querySelectorAll('g.dynam text[text-anchor="middle"]')) {
    const runs = [...text.querySelectorAll('tspan[font-size]')]
    const at = runs.findIndex((run) => run.hasAttribute('font-family'))
    const sign = runs[at]
    if (!sign) continue
    const saysWords = (run: Element) => /\p{L}/u.test(run.textContent)
    const before = runs.slice(0, at).some(saysWords)
    const after = runs.slice(at + 1).some(saysWords)
    if (before === after) continue
    const [size = 0] = numbers(sign.getAttribute('font-size'))
    const half = signsWidth(sign.textContent.trim(), size) / 2
    const beat = Number(text.getAttribute('x'))
    text.setAttribute('text-anchor', after ? 'start' : 'end')
    text.setAttribute('x', String(Math.round(after ? beat - half : beat + half)))
  }
}

function behindDynamic<Word extends Placed>(
  word: Word,
  line: readonly Placed[],
  space: number,
): { readonly word: Word; readonly along: number; readonly dynamic?: Placed } {
  for (const dynamic of line) {
    const box = letterBox(dynamic, space)
    if (!box || word.left > box.right || word.left < box.left - space) continue
    const along = box.right + DYNAMIC_TO_HAIRPIN_SPACES * space - word.left
    return { word: { ...word, left: word.left + along, right: word.right + along }, along, dynamic }
  }
  return { word, along: 0 }
}

function clearOfDynamics(mark: Placed, line: readonly Placed[], space: number): Placed {
  if (!mark.element.matches('.hairpin') || mark.element.querySelector('circle, ellipse'))
    return mark
  const gap = DYNAMIC_TO_HAIRPIN_SPACES * space
  const boxes = line.flatMap((mark) => {
    const box = letterBox(mark, space)
    return box ? [{ left: box.left - gap, right: box.right + gap }] : []
  })
  const inside = (x: number) => boxes.find((box) => box.left < x && x < box.right)
  const left = inside(mark.left)?.right ?? mark.left
  const right = inside(mark.right)?.left ?? mark.right
  const moved = left !== mark.left || right !== mark.right
  return moved && right - left >= SHORTEST_HAIRPIN_SPACES * space
    ? drawHairpin(mark, left, right)
    : mark
}

function sinkUnderBeams(mark: Placed, beams: readonly Element[], space: number): number {
  const box = letterBox(mark, space)
  if (!box) return 0
  const touched = beams
    .map((beam) => beamAcross(beam, box.left, box.right))
    .filter((beam) => beam.top < box.bottom && beam.bottom > box.top)
  return Math.max(
    0,
    ...touched.map((beam) => beam.bottom + BEAM_TO_DYNAMIC_SPACES * space - box.top),
  )
}

export function alignDynamicsLines(svg: SVGSVGElement) {
  closeBrackets(svg)
  centreDynamicsOnBeats(svg)
  const space = staffSpace(svg)
  if (space <= 0) return
  for (const system of svg.querySelectorAll('g.system')) {
    const bottoms = stavesIn(system.querySelector('g.measure')).flatMap(
      (staff) => linesOf(staff)?.bottom ?? [],
    )
    if (bottoms.length === 0) continue
    const bands = new Map<number, Placed[]>()
    const marks = [
      ...[...system.querySelectorAll('g.dynam')].map(placedDynamic),
      ...[...system.querySelectorAll('g.hairpin')].map((each) => placedHairpin(each, space)),
    ]
    for (const mark of marks) {
      if (!mark || movedByHand(mark.element)) continue
      const band = bottoms.filter((bottom) => bottom < mark.baseline).length - 1
      if (band < 0) continue
      bands.set(band, [...(bands.get(band) ?? []), mark])
    }
    const words = [...system.querySelectorAll('g.dir')].flatMap((element) => {
      const box = textBox(element.querySelector('text'), 'start')
      const [baseline] = numbers(element.querySelector('text')?.getAttribute('y') ?? null)
      return box && baseline !== undefined && !movedByHand(element)
        ? [{ element, baseline, ...box }]
        : []
    })
    const beams = [...system.querySelectorAll('g.beam')]
    for (const band of bands.values()) {
      keepDynamicsApart(band, space)
      const sunk = band.map((mark) => sinkUnderBeams(mark, beams, space))
      const shifts = dynamicsLineShifts(
        band.map((mark, at) => ({ ...mark, baseline: mark.baseline + (sunk[at] ?? 0) })),
        space,
      ).map((shift, at) => shift + (sunk[at] ?? 0))
      const placed = band.map((mark) => clearOfDynamics(mark, band, space))
      placed.forEach(({ element }, at) => shiftDown(element, shifts[at] ?? 0))
      for (const word of words) {
        const { word: behind, along, dynamic } = behindDynamic(word, placed, space)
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
          (letterBox(mark, space)?.right ?? mark.right) > word.left &&
          mark.baseline < word.bottom &&
          word.top - mark.baseline < WORDS_REACH_SPACES * space
            ? [shifts[at] ?? 0]
            : [],
        )
        shiftDown(word.element, Math.max(0, ...over))
      }
    }
  }
}
