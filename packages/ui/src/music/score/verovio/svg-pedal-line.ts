import { SIDE_PEDALS } from '@piano/music'
import type { PedalLook } from '@piano/music/notation'
import { numbers, staffSpace } from './svg-glyphs'
import { SVG } from './svg-namespace'
import { movedByHand } from './svg-dynamics-line'

const PRESSED_WIDTHS: Readonly<Record<string, number>> = { E650: 4.1, E659: 5.4 }
const LIFTED_WIDTH = 1.8
const ROW_SPACES = 2.6
const UNDER_STAFF_SPACES = 3.4
const WORD_SPACES = 2.2
const LETTER_EMS = 0.45
const SOFT_WORDS = { down: 'una corda', change: 'una corda', up: 'tre corde' } as const
const PEDALS = ['sustain', ...SIDE_PEDALS] as const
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

const nameOf = (use: Element) =>
  (use.getAttribute('href') ?? use.getAttribute('xlink:href') ?? '').slice(1, 5)

function pedalMark(element: Element, space: number): PedalMark | null {
  const signs = [...element.querySelectorAll('use, text')].flatMap((use): PedalSign[] => {
    const word = use.tagName === 'text'
    const [x, y, scale = FULL_SIZE] = word
      ? [Number(use.getAttribute('x')), Number(use.getAttribute('y'))]
      : numbers(use.getAttribute('transform'))
    if (x === undefined || y === undefined) return []
    const width = word
      ? use.textContent.length * LETTER_EMS * WORD_SPACES
      : (PRESSED_WIDTHS[nameOf(use)] ?? LIFTED_WIDTH)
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
    if (use.tagName === 'text') {
      use.setAttribute('x', String(Math.round(x + right)))
      use.setAttribute('y', String(y))
      continue
    }
    const transform = use.getAttribute('transform') ?? ''
    use.setAttribute(
      'transform',
      transform.replace(/translate\([^)]*\)/, `translate(${Math.round(x + right)}, ${y})`),
    )
  }
}

const staffBottom = (system: Element): number =>
  Math.max(
    ...[...system.querySelectorAll('g.staff > path')].flatMap((line) =>
      numbers(line.getAttribute('d')).filter((_, at) => at % 2 === 1),
    ),
  )

function alignPedalMarks(svg: SVGSVGElement) {
  const space = staffSpace(svg)
  if (space <= 0) return
  for (const system of svg.querySelectorAll('g.system')) {
    let row = staffBottom(system) + (UNDER_STAFF_SPACES - ROW_SPACES) * space
    for (const pedal of PEDALS) row = alignRow(system, pedal, row + ROW_SPACES * space, space)
  }
}

function alignRow(system: Element, pedal: (typeof PEDALS)[number], least: number, space: number) {
  const marks = [...system.querySelectorAll(`g.pedal.${pedal}`)]
    .filter((element) => !movedByHand(element))
    .flatMap((element) => pedalMark(element, space) ?? [])
    .toSorted((a, b) => a.left - b.left)
  if (marks.length === 0) return least - ROW_SPACES * space
  const line = Math.max(least, ...marks.map((mark) => mark.y))
  let reach = -Infinity
  for (const mark of marks) {
    const nudge = Math.max(0, reach - mark.left)
    const right = nudge <= MOST_NUDGE_SPACES * space ? nudge : 0
    place(mark, right, line)
    reach = mark.right + right
  }
  return line
}

const actOf = (element: Element): Act => {
  const signs = [...element.querySelectorAll('use')]
  const presses = signs.some((use) => nameOf(use) in PRESSED_WIDTHS)
  return !presses ? 'up' : signs.length > 1 ? 'change' : 'down'
}

function wordSoftPedal(svg: SVGSVGElement) {
  const space = staffSpace(svg)
  for (const element of svg.querySelectorAll('g.pedal.una-corda')) {
    const [first, ...others] = element.querySelectorAll('use')
    if (!first) continue
    const act = actOf(element)
    element.setAttribute('data-act', act)
    const [x = 0, y = 0] = numbers(first.getAttribute('transform'))
    const text = svg.ownerDocument.createElementNS(SVG, 'text')
    text.setAttribute('x', String(x))
    text.setAttribute('y', String(y))
    text.setAttribute('font-style', 'italic')
    const word = svg.ownerDocument.createElementNS(SVG, 'tspan')
    word.setAttribute('font-size', `${WORD_SPACES * space}px`)
    word.textContent = SOFT_WORDS[act]
    text.append(word)
    first.replaceWith(text)
    for (const other of others) other.remove()
  }
}

const HOOK_SPACES = 1.1
const NOTCH_SPACES = 0.7
const LINE_SPACES = 0.12
const DASH_SPACES = 0.8
const CLEAR_SPACES = 0.4
const LEAD_IN_SPACES = 5
const SHALLOWEST_SPACES = 1.2
const PARENTHESIS_SPACES = 0.6

const ACTS = ['down', 'change', 'up'] as const
type Act = (typeof ACTS)[number]

interface PedalStep extends PedalMark {
  readonly element: Element
  readonly act: Act
  readonly held: boolean
  readonly level: number
  readonly at: number
}

function pedalStep(element: Element, space: number): PedalStep | null {
  const mark = pedalMark(element, space)
  if (!mark) return null
  const ped = mark.signs.find(({ use }) => nameOf(use) in PRESSED_WIDTHS)
  const worded = element.getAttribute('data-act')
  const act = ACTS.find((each) => each === worded) ?? actOf(element)
  const level = [...element.classList].find((each) => each.startsWith('level-'))?.slice(6)
  return {
    ...mark,
    element,
    act,
    held: element.classList.contains('held'),
    level: Number(level ?? 100) / 100,
    at: ped?.x ?? mark.left,
  }
}

function staffEnds(system: Element): readonly [number, number] | null {
  const xs = [...system.querySelectorAll('g.staff > path')].flatMap((line) =>
    numbers(line.getAttribute('d')).filter((_, at) => at % 2 === 0),
  )
  return xs.length > 0 ? [Math.min(...xs), Math.max(...xs)] : null
}

function stroke(element: Element, points: readonly (readonly [number, number])[], space: number) {
  const path = element.ownerDocument.createElementNS(SVG, 'path')
  path.setAttribute('d', points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' '))
  path.setAttribute('fill', 'none')
  path.setAttribute('stroke', 'currentColor')
  path.setAttribute('stroke-width', String(Math.round(LINE_SPACES * space)))
  path.setAttribute('stroke-linejoin', 'miter')
  element.append(path)
  return path
}

function inParentheses(step: PedalStep, space: number): number {
  const [top, bottom] = [step.y - 1.7 * space, step.y + 0.3 * space]
  const bow = PARENTHESIS_SPACES * space
  const { left, right } = step
  for (const [x, side] of [
    [left - space * 0.2, -1],
    [right + space * 0.2, 1],
  ] as const)
    stroke(step.element, [], space).setAttribute(
      'd',
      `M${x} ${top} Q${x + side * bow} ${(top + bottom) / 2} ${x} ${bottom}`,
    )
  return right + space * 0.2 + bow / 2
}

function drawPedalLine(
  system: Element,
  pedal: (typeof PEDALS)[number],
  look: 'line' | 'dashed',
  space: number,
) {
  const staff = staffEnds(system)
  const steps = [...system.querySelectorAll(`g.pedal.${pedal}`)]
    .flatMap((element) => pedalStep(element, space) ?? [])
    .toSorted((a, b) => a.at - b.at)
  if (!staff) return
  const [first] = steps
  if (!first) return
  const heightOf = ({ y, level }: PedalStep) =>
    look === 'line' ? y - (1 - level) * SHALLOWEST_SPACES * space : y
  const clear = CLEAR_SPACES * space
  const notch = NOTCH_SPACES * space
  const draw = (owner: Element, points: readonly (readonly [number, number])[]) => {
    const path = stroke(owner, points, space)
    if (look === 'dashed') path.setAttribute('stroke-dasharray', String(DASH_SPACES * space))
  }
  if (first.act !== 'down') {
    const from = Math.max(staff[0], first.at - LEAD_IN_SPACES * space)
    const to = first.act === 'change' && look === 'line' ? first.at - notch : first.left
    draw(first.element, [
      [from, first.y],
      [to, first.y],
    ])
  }
  for (const [i, step] of steps.entries()) {
    const next = steps[i + 1]
    const height = heightOf(step)
    if (look === 'line' && step.act !== 'down') for (const { use } of step.signs) use.remove()
    if (look === 'line' && step.act === 'change') {
      const before = steps[i - 1] ? heightOf(steps[i - 1] ?? step) : step.y
      const peak = Math.min(before, height) - HOOK_SPACES * space
      stroke(
        step.element,
        [
          [step.at - notch, before],
          [step.at, peak],
          [step.at + notch, height],
        ],
        space,
      )
    }
    if (step.act === 'up') {
      if (look !== 'line') continue
      const before = steps[i - 1] ? heightOf(steps[i - 1] ?? step) : step.y
      stroke(
        step.element,
        [
          [step.at - clear, before],
          [step.at, before],
          [step.at, before - HOOK_SPACES * space],
        ],
        space,
      )
      continue
    }
    const begins =
      look === 'line' && step.act === 'change'
        ? step.at + notch
        : (step.held ? inParentheses(step, space) : step.right) + clear
    const ends = !next
      ? staff[1]
      : look === 'line'
        ? next.act === 'change'
          ? next.at - notch
          : next.act === 'up'
            ? next.at - clear
            : next.left - clear
        : next.left - clear
    if (ends > begins)
      draw(step.element, [
        [begins, height],
        [ends, height],
      ])
  }
}

export function drawPedalMarks(svg: SVGSVGElement, look: PedalLook = 'signs') {
  for (const room of svg.querySelectorAll('g.pedal.room')) room.remove()
  wordSoftPedal(svg)
  alignPedalMarks(svg)
  const space = staffSpace(svg)
  if (look === 'signs' || space <= 0) return
  for (const system of svg.querySelectorAll('g.system'))
    for (const pedal of PEDALS)
      drawPedalLine(system, pedal, pedal === 'una-corda' ? 'dashed' : look, space)
}
