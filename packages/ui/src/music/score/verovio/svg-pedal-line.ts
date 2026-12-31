import type { PedalLook } from '@piano/music/notation'
import { numbers, staffSpace } from './svg-glyphs'
import { SVG } from './svg-namespace'
import { movedByHand } from './svg-dynamics-line'

const PEDAL_DOWN = 'E650'
const WIDTH_SPACES = { down: 4.1, up: 1.8 } as const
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

function pedalMark(element: Element, space: number): PedalMark | null {
  const signs = [...element.querySelectorAll('use')].flatMap((use): PedalSign[] => {
    const [x, y, scale = FULL_SIZE] = numbers(use.getAttribute('transform'))
    if (x === undefined || y === undefined) return []
    const name = (use.getAttribute('href') ?? use.getAttribute('xlink:href') ?? '').slice(1, 5)
    const width = name === PEDAL_DOWN ? WIDTH_SPACES.down : WIDTH_SPACES.up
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
    const transform = use.getAttribute('transform') ?? ''
    use.setAttribute(
      'transform',
      transform.replace(/translate\([^)]*\)/, `translate(${Math.round(x + right)}, ${y})`),
    )
  }
}

function alignPedalMarks(svg: SVGSVGElement) {
  const space = staffSpace(svg)
  if (space <= 0) return
  for (const system of svg.querySelectorAll('g.system')) {
    const marks = [...system.querySelectorAll('g.pedal')]
      .filter((element) => !movedByHand(element))
      .flatMap((element) => pedalMark(element, space) ?? [])
      .toSorted((a, b) => a.left - b.left)
    const line = Math.max(...marks.map((mark) => mark.y))
    let reach = -Infinity
    for (const mark of marks) {
      const nudge = Math.max(0, reach - mark.left)
      const right = nudge <= MOST_NUDGE_SPACES * space ? nudge : 0
      place(mark, right, line)
      reach = mark.right + right
    }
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

type Act = 'down' | 'change' | 'up'

interface PedalStep extends PedalMark {
  readonly element: Element
  readonly act: Act
  readonly held: boolean
  readonly level: number
  readonly at: number
}

const nameOf = (use: Element) =>
  (use.getAttribute('href') ?? use.getAttribute('xlink:href') ?? '').slice(1, 5)

function pedalStep(element: Element, space: number): PedalStep | null {
  const mark = pedalMark(element, space)
  if (!mark) return null
  const ped = mark.signs.find(({ use }) => nameOf(use) === PEDAL_DOWN)
  const act = !ped ? 'up' : mark.signs.length > 1 ? 'change' : 'down'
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

function drawPedalLine(system: Element, look: 'line' | 'dashed', space: number) {
  const staff = staffEnds(system)
  const steps = [...system.querySelectorAll('g.pedal')]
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
  alignPedalMarks(svg)
  const space = staffSpace(svg)
  if (look === 'signs' || space <= 0) return
  for (const system of svg.querySelectorAll('g.system')) drawPedalLine(system, look, space)
}
