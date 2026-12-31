import { SVG } from './svg-namespace'
import { glyphBox, numbers, staffSpace } from './svg-glyphs'
import { namedFamily } from './svg-letters'

const MOVED_ALONG = ['hairpin', 'octave', 'bracketSpan', 'lv', 'gliss']
  .map((line) => `g.${line}[data-ho]`)
  .join(', ')
const MOVED_UP = 'g.gliss[data-vo], g.arpeg[data-vo]:has(> rect), g.arpeg.curved[data-vo]'

const LINE_STYLES = [
  'line',
  'line-dashed',
  'line-arrow',
  'line-dashed-arrow',
  'line-wavy',
  'line-thick',
  'line-widening',
  'line-narrowing',
] as const
const WEDGES = ['line-widening', 'line-narrowing'] as const
const THICK = 5

const turnsRight = (hook: Element) => {
  const [first, , , , last] =
    hook
      .getAttribute('points')
      ?.match(/-?\d+(?:\.\d+)?/g)
      ?.map(Number) ?? []
  return first !== undefined && last !== undefined && last > first
}

function openBrackets(svg: SVGSVGElement) {
  for (const hook of svg.querySelectorAll('g.bracketSpan.bracket-start polyline'))
    if (!turnsRight(hook)) hook.remove()
  for (const hook of svg.querySelectorAll('g.bracketSpan.bracket-end polyline'))
    if (turnsRight(hook)) hook.remove()
}

function wedgeLines(svg: SVGSVGElement) {
  for (const pieces of linePieces(svg).values()) {
    const style = WEDGES.find((each) => pieces[0]?.group.classList.contains(each))
    if (!style) continue
    const whole = pieces.reduce((sum, { x1, x2 }) => sum + x2 - x1, 0)
    let done = 0
    for (const { path, x1, x2, y } of pieces) {
      const size = Number(path.getAttribute('stroke-width') ?? 18) * (THICK / 2)
      const halfAt = (along: number) =>
        size * (style === 'line-widening' ? along / whole : 1 - along / whole)
      const start = halfAt(done)
      done += x2 - x1
      const end = halfAt(done)
      path.setAttribute(
        'd',
        `M${x1} ${y - start} L${x2} ${y - end} L${x2} ${y + end} L${x1} ${y + start} Z`,
      )
      path.setAttribute('fill', 'currentColor')
      path.setAttribute('stroke-width', '0')
    }
  }
}

const WORDS_SPACES = 2.2
const WORDS_GAP_SPACES = 0.5
const STUB_SPACES = 1
const LEAST_LINE_SPACES = 1
const HALF_X_HEIGHT = 0.22

const lineIdOf = (group: Element) =>
  group.id || [...group.classList].find((each) => each.startsWith('id-'))?.slice(3)

interface LinePiece {
  readonly group: Element
  readonly path: Element
  readonly x1: number
  readonly x2: number
  readonly y: number
}

function linePieces(svg: SVGSVGElement): Map<string, LinePiece[]> {
  const lines = new Map<string, LinePiece[]>()
  for (const group of svg.querySelectorAll('g.bracketSpan')) {
    const id = lineIdOf(group)
    for (const path of group.querySelectorAll('path')) {
      const ends = endsOf(path.getAttribute('d'))
      if (id && ends) lines.set(id, [...(lines.get(id) ?? []), { group, path, ...ends }])
    }
  }
  return lines
}

const longest = (pieces: readonly LinePiece[]) =>
  pieces.reduce<LinePiece | undefined>(
    (best, piece) => (best && best.x2 - best.x1 >= piece.x2 - piece.x1 ? best : piece),
    undefined,
  )

function drawWords(
  { group, path, x1, x2, y }: LinePiece,
  words: string,
  at: string,
  space: number,
) {
  const document = group.ownerDocument
  const size = WORDS_SPACES * space
  const text = document.createElementNS(SVG, 'text')
  text.setAttribute('font-style', 'italic')
  const word = document.createElementNS(SVG, 'tspan')
  word.setAttribute('font-size', `${size}px`)
  word.textContent = words
  text.append(word)
  group.append(text)
  const canvas = document.createElement('canvas').getContext('2d')
  if (canvas) canvas.font = `italic ${size}px ${namedFamily(document, 'var(--font-score)')}`
  const width = canvas?.measureText(words).width ?? words.length * size * 0.45
  const gap = WORDS_GAP_SPACES * space
  const stub =
    group.querySelector('polyline') && !group.matches('[class*="line"]') ? STUB_SPACES * space : 0
  const left =
    at === 'middle' ? (x1 + x2 - width) / 2 : at === 'end' ? x2 - stub - width : x1 + stub
  const fits = x2 - x1 >= width + stub + gap + LEAST_LINE_SPACES * space
  text.setAttribute('x', String(Math.round(left)))
  text.setAttribute('y', String(Math.round(fits ? y + HALF_X_HEIGHT * size : y - gap)))
  if (!fits) return
  for (const [from, to] of [
    [x1, left - gap],
    [left + width + gap, x2],
  ] as const) {
    if (to - from < gap) continue
    const piece = path.cloneNode()
    if (piece instanceof SVGPathElement) piece.setAttribute('d', `M${from} ${y} L${to} ${y}`)
    path.before(piece)
  }
  path.remove()
}

function wordLines(svg: SVGSVGElement) {
  const space = staffSpace(svg)
  if (space <= 0) return
  for (const pieces of linePieces(svg).values()) {
    const label = pieces.map(({ group }) => group.getAttribute('data-label')).find(Boolean)
    const [, at = 'start', words] = /^(start|middle|end):(.+)$/s.exec(label ?? '') ?? []
    const piece = at === 'middle' ? longest(pieces) : at === 'end' ? pieces.at(-1) : pieces[0]
    if (words && piece) drawWords(piece, words, at, space)
    for (const { group } of pieces) group.querySelector('title.labelAttr')?.remove()
  }
}

const endsOf = (d: string | null) => {
  const [x1, y, x2] = (d ?? '').match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? []
  return x1 === undefined || y === undefined || x2 === undefined ? null : { x1, y, x2 }
}

export interface Stroke {
  readonly from: readonly [number, number]
  readonly to: readonly [number, number]
}

export function wave({ from: [x1, y1], to: [x2, y2] }: Stroke, size: number): string {
  const length = Math.hypot(x2 - x1, y2 - y1)
  const steps = Math.max(2, Math.round(length / (size * 5)))
  const [dx, dy] = [(x2 - x1) / steps, (y2 - y1) / steps]
  const [across, up] = [(-(y2 - y1) / length) * size * 4, ((x2 - x1) / length) * size * 4]
  const turns = Array.from({ length: steps }, (_, i) => {
    const side = i % 2 === 0 ? -1 : 1
    const [mx, my] = [x1 + dx * (i + 0.5), y1 + dy * (i + 0.5)]
    return `Q${mx + side * across} ${my + side * up} ${x1 + dx * (i + 1)} ${y1 + dy * (i + 1)}`
  })
  return `M${x1} ${y1} ${turns.join(' ')}`
}

function arrowHead(svg: SVGSVGElement, points: string): Element {
  const arrow = svg.ownerDocument.createElementNS(SVG, 'polygon')
  arrow.setAttribute('points', points)
  arrow.setAttribute('fill', 'currentColor')
  return arrow
}

const GLISSANDO_WAVE = 14

function drawWave(path: Element, stroke: Stroke, size: number) {
  path.setAttribute('d', wave(stroke, size))
  path.setAttribute('fill', 'none')
  path.setAttribute('stroke-linecap', 'round')
}

function waveGlissandos(svg: SVGSVGElement) {
  for (const path of svg.querySelectorAll('g.gliss.wavy path')) {
    const [x1, y1, x2, y2] = numbers(path.getAttribute('d'))
    if (x1 !== undefined && y1 !== undefined && x2 !== undefined && y2 !== undefined)
      drawWave(path, { from: [x1, y1], to: [x2, y2] }, GLISSANDO_WAVE)
  }
}

const NOTE_LINE = { width: 0.17, gap: 0.4, before: 2.5, lean: 3 } as const
const OPEN_LINE = /\b(from|to)-(\S+)/

function openNoteLines(svg: SVGSVGElement) {
  const space = staffSpace(svg)
  for (const group of svg.querySelectorAll('g.gliss.note-line')) {
    const [, end, id = ''] = OPEN_LINE.exec(group.getAttribute('class') ?? '') ?? []
    const note = svg.querySelector(`[id="${CSS.escape(id)}"]`)
    const head = glyphBox(note?.querySelector('g.notehead > use'), space)
    if (!end || !head || group.querySelector('path')) continue
    const y = (head.top + head.bottom) / 2
    const lean =
      NOTE_LINE.lean *
      space *
      (group.classList.contains('rising') ? -1 : group.classList.contains('falling') ? 1 : 0)
    const staves = (group.closest('g.system') ?? svg).querySelectorAll('g.staff > path')
    const right = Math.max(...[...staves].map((line) => numbers(line.getAttribute('d'))[2] ?? 0))
    const from = head.right + NOTE_LINE.gap * space
    const to = head.left - NOTE_LINE.gap * space
    const path = svg.ownerDocument.createElementNS(SVG, 'path')
    path.setAttribute(
      'd',
      end === 'from'
        ? `M${from} ${y} L${right} ${y + lean}`
        : `M${to - NOTE_LINE.before * space} ${y - lean} L${to} ${y}`,
    )
    path.setAttribute('stroke-width', String(NOTE_LINE.width * space))
    group.append(path)
  }
}

function noteLines(svg: SVGSVGElement) {
  const lines = [...svg.querySelectorAll('g.gliss.note-line')]
  for (const group of lines) {
    const path = group.querySelector('path')
    const [x1, y1, x2, y2] = numbers(path?.getAttribute('d') ?? null)
    if (!path || x1 === undefined || y1 === undefined || x2 === undefined || y2 === undefined)
      continue
    const size = Number(path.getAttribute('stroke-width') ?? 27)
    path.setAttribute('stroke-linecap', 'butt')
    if (group.matches('.dashed, .dashed-arrow'))
      path.setAttribute('stroke-dasharray', `${size * 4} ${size * 3}`)
    const id = lineIdOf(group)
    if (
      !group.matches('.arrow, .dashed-arrow') ||
      group.matches('[class*="from-"]') ||
      lines.findLast((each) => lineIdOf(each) === id) !== group
    )
      continue
    const length = Math.hypot(x2 - x1, y2 - y1)
    const head = Math.min(size * 5, length)
    const [along, up] = [(x2 - x1) / length, (y2 - y1) / length]
    const [x, y] = [x2 - along * head, y2 - up * head]
    const half = head / 2
    path.setAttribute('d', `M${x1} ${y1} L${x} ${y}`)
    group.append(
      arrowHead(
        svg,
        `${x2},${y2} ${x + up * half},${y - along * half} ${x - up * half},${y + along * half}`,
      ),
    )
  }
}

function curveArpeggios(svg: SVGSVGElement) {
  for (const group of svg.querySelectorAll('g.arpeg.curved')) {
    const rects = [...group.querySelectorAll('rect')]
    const boxes = rects.map((rect) => {
      const read = (name: string) => Number(rect.getAttribute(name) ?? 0)
      const [x, y] = [read('x'), read('y')]
      return { x, y, right: x + read('width'), bottom: y + read('height') }
    })
    const thin = Math.min(
      ...boxes.map(({ y, bottom, x, right }) => Math.min(bottom - y, right - x)),
    )
    if (boxes.length === 0) continue
    const left = Math.min(...boxes.map(({ x }) => x))
    const right = Math.max(...boxes.map((box) => box.right))
    const top = Math.min(...boxes.map(({ y }) => y))
    const bottom = Math.max(...boxes.map((box) => box.bottom))
    const bow = 2 * left - right
    const third = (bottom - top) / 3
    const arc = svg.ownerDocument.createElementNS(SVG, 'path')
    arc.setAttribute(
      'd',
      `M${right} ${top} C${bow} ${top + third} ${bow} ${bottom - third} ${right} ${bottom}`,
    )
    arc.setAttribute('fill', 'none')
    arc.setAttribute('stroke', 'currentColor')
    arc.setAttribute('stroke-width', String(thin))
    arc.setAttribute('stroke-linecap', 'round')
    rects[0]?.before(arc)
    for (const rect of rects) rect.remove()
  }
}

export function shiftLines(svg: SVGSVGElement, space = staffSpace(svg)) {
  const by = (line: Element, name: string) =>
    (Number.parseFloat(line.getAttribute(name) ?? '0') * space) / 2
  for (const line of svg.querySelectorAll(`${MOVED_ALONG}, ${MOVED_UP}`)) {
    const up = line.matches(MOVED_UP) ? by(line, 'data-vo') : 0
    line.setAttribute('transform', `translate(${by(line, 'data-ho')}, ${0 - up})`)
  }
}

export function restyleLines(svg: SVGSVGElement) {
  openBrackets(svg)
  wordLines(svg)
  wedgeLines(svg)
  openNoteLines(svg)
  waveGlissandos(svg)
  noteLines(svg)
  curveArpeggios(svg)
  for (const group of svg.querySelectorAll('g.bracketSpan')) {
    const style = LINE_STYLES.find((each) => group.classList.contains(each))
    if (!style) continue
    for (const hook of group.querySelectorAll('polyline')) hook.remove()
    const paths = [...group.querySelectorAll('path')]
    for (const path of paths) {
      const ends = endsOf(path.getAttribute('d'))
      if (!ends) continue
      const { x1, y, x2 } = ends
      const size = Number(path.getAttribute('stroke-width') ?? 18)
      if (style === 'line-thick') path.setAttribute('stroke-width', String(size * THICK))
      if (style === 'line-wavy') {
        drawWave(path, { from: [x1, y], to: [x2, y] }, size)
        continue
      }
      if (style === 'line-dashed' || style === 'line-dashed-arrow')
        path.setAttribute('stroke-dasharray', `${size * 4} ${size * 3}`)
      if ((style === 'line-arrow' || style === 'line-dashed-arrow') && path === paths.at(-1)) {
        const head = size * 6
        path.setAttribute('d', `M${x1} ${y} L${x2 - head} ${y}`)
        group.append(
          arrowHead(svg, `${x2},${y} ${x2 - head},${y - head / 2} ${x2 - head},${y + head / 2}`),
        )
      }
    }
  }
}
