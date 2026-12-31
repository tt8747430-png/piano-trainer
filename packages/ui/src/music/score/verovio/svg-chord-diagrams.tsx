import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { chordLines, lookedSymbol, printedParts, type ChordPrint } from '@piano/music'
import {
  harmId,
  pageTextOf,
  ROOM_OVER_CHORD,
  textFamily,
  textScale,
  type RoomOverChord,
  type Score,
} from '@piano/music/notation'
import { elementsIn } from '../../../lib/elements'
import { PX_PER_MM } from '../../../lib/sheet-views'
import { KeyDiagram } from '../../KeyDiagram'
import {
  CHORD_LIST_GAP,
  chordList,
  DIAGRAM_GAP,
  DIAGRAM_HEIGHT,
  DIAGRAM_WIDTH,
  diagramsAbove,
  type PlacedDiagram,
} from '../chord-diagrams'
import { capoLine, chordNamePx } from '../label-row'
import { numbers } from './svg-glyphs'
import { SVG } from './svg-namespace'
import { LYRIC_SIZE, type PageSetup } from './toolkit'

const PER_MM = 100
const PER_PX = PER_MM / PX_PER_MM
const UNITS_PER_STAFF = 8
const TEXT_LINE = 0.878
const TEXT_DESCENT = 0.218
const SYMBOL_HEIGHT = 0.95
const NAME_LIFT = 0.5
const RAISED = 0.7
const RAISE = 0.35
const BEFORE_ANCHOR: Readonly<Record<string, number>> = { start: 0, middle: 0.5, end: 1 }

export const DRAWN_LINE = '[data-slot="chord-line"]'
export const DRAWN_DIAGRAM = 'svg[data-slot="key-diagram"]'

const widthOf = ({ width, margins }: PageSetup) => width - margins.left - margins.right
const heightOf = ({ height, margins }: PageSetup) => height - margins.top - margins.bottom

const engravedTextSize = ({ staffMm, styles }: PageSetup): number =>
  ((LYRIC_SIZE * staffMm * PER_MM) / UNITS_PER_STAFF) * textScale(pageTextOf(styles), 'words')

export interface OverChords {
  readonly diagrams: boolean
  readonly line: boolean
}

export function roomOverChords(page: PageSetup, { diagrams, line }: OverChords): RoomOverChord {
  const size = engravedTextSize(page)
  const symbol = size * SYMBOL_HEIGHT * textScale(pageTextOf(page.styles), 'chords')
  const needed =
    symbol +
    (line ? capoLine(symbol) : 0) +
    (diagrams ? (DIAGRAM_HEIGHT + 2 * DIAGRAM_GAP) * PER_PX : 0)
  return {
    tall: (needed / size + TEXT_DESCENT) / TEXT_LINE,
    least: diagrams ? (DIAGRAM_WIDTH * PER_PX) / size : 0,
  }
}

export function clearRoomOverChords(svg: SVGSVGElement, page: PageSetup) {
  const size = engravedTextSize(page)
  for (const room of svg.querySelectorAll(`[id$="${ROOM_OVER_CHORD}"]`)) {
    const text = room.closest('text')
    const [tall = size] = numbers(
      room.querySelector('[font-size]')?.getAttribute('font-size') ?? null,
    )
    const [y = 0] = numbers(text?.getAttribute('y') ?? null)
    text?.setAttribute('y', String(Math.round(y + TEXT_DESCENT * (tall - size))))
    room.remove()
  }
}

function drawnDiagrams(diagrams: readonly PlacedDiagram[]): SVGSVGElement[] {
  const host = document.createElement('div')
  host.style.cssText = 'position:absolute;visibility:hidden;contain:strict'
  document.body.append(host)
  const root = createRoot(host)
  flushSync(() =>
    root.render(
      diagrams.map(({ keys, bass }, at) => (
        <KeyDiagram key={at} keys={keys} ring={bass ?? undefined} onPaper />
      )),
    ),
  )
  for (const shape of elementsIn(host, 'rect, line, circle', SVGElement)) {
    const { fill, stroke } = getComputedStyle(shape)
    shape.removeAttribute('class')
    shape.style.fill = fill
    shape.style.stroke = stroke
  }
  const drawn = elementsIn(host, DRAWN_DIAGRAM, SVGSVGElement).map((element, at) => {
    const copy = element.cloneNode(true)
    const placed = diagrams[at]
    if (!(copy instanceof SVGSVGElement) || !placed) throw new Error('No chord diagram was drawn')
    copy.removeAttribute('class')
    const { left, top, width, height } = placed
    for (const [name, value] of Object.entries({ x: left, y: top, width, height }))
      copy.setAttribute(name, String(Math.round(value * PER_PX)))
    return copy
  })
  root.unmount()
  host.remove()
  return drawn
}

export function drawOverChords(
  svg: SVGSVGElement,
  score: Score,
  page: PageSetup,
  { diagrams, line }: OverChords,
) {
  const written = new Map(
    score.measures.flatMap(({ chords }) =>
      chords.map((chord): [string, typeof chord] => [harmId(chord.tick), chord]),
    ),
  )
  for (const system of svg.querySelectorAll('g.system')) {
    const chords = elementsIn(system, 'g.harm:not(.mark-not-printed)', SVGGElement).flatMap(
      (harm) => {
        const chord = written.get(harm.id)
        const text = harm.querySelector('text')
        const [x] = numbers(text?.getAttribute('x') ?? null)
        const [y] = numbers(text?.getAttribute('y') ?? null)
        if (chord === undefined || !text || x === undefined || y === undefined) return []
        const [right = 0, down = 0] = numbers(harm.getAttribute('transform'))
        const [size = 0] = numbers(
          text.querySelector('[font-size]:not([font-size="0px"])')?.getAttribute('font-size') ??
            null,
        )
        const anchor = text.getAttribute('text-anchor') ?? 'start'
        const before = BEFORE_ANCHOR[anchor] ?? 0
        const { upper } = chordLines(chord)
        const raised = line && upper ? capoLine(size) : 0
        if (upper && raised > 0) {
          const name = nameText(
            lookedSymbol(upper.symbol, chord.look),
            { x: x + right, y: y + down - raised, size, anchor, italic: upper.capo },
            page,
          )
          name.dataset.slot = 'chord-line'
          system.append(name)
        }
        return [
          {
            symbol: chord.symbol,
            left: (x + right) / PER_PX - before * (DIAGRAM_WIDTH - DIAGRAM_GAP),
            top: (y + down - raised - SYMBOL_HEIGHT * size) / PER_PX - DIAGRAM_GAP,
          },
        ]
      },
    )
    if (!diagrams) continue
    const placed = diagramsAbove(
      chords.toSorted((a, b) => a.left - b.left),
      widthOf(page) * PX_PER_MM,
    )
    system.append(
      ...drawnDiagrams(placed.map((each) => ({ ...each, top: each.of.top + each.top }))),
    )
  }
}

interface PageList {
  readonly list: ReturnType<typeof chordList>
  readonly room: number
}

export function pageChordList(symbols: readonly string[], page: PageSetup): PageList | undefined {
  const list = chordList(symbols, {
    width: widthOf(page) * PX_PER_MM,
    most: (heightOf(page) * PX_PER_MM) / 2,
    name: chordNamePx(page.styles),
  })
  return list.chords.length > 0
    ? { list, room: (list.height + CHORD_LIST_GAP) / PX_PER_MM }
    : undefined
}

function nameText(
  symbol: string,
  at: {
    readonly x: number
    readonly y: number
    readonly size: number
    readonly anchor?: string
    readonly italic?: boolean
  },
  { styles, chordPrint }: { readonly styles: PageSetup['styles']; readonly chordPrint: ChordPrint },
): SVGTextElement {
  const { root, letters, raised, bass } = printedParts(symbol, chordPrint)
  const text = document.createElementNS(SVG, 'text')
  text.setAttribute('x', String(Math.round(at.x)))
  text.setAttribute('y', String(Math.round(at.y)))
  text.setAttribute('text-anchor', at.anchor ?? 'middle')
  if (at.italic) text.style.fontStyle = 'italic'
  text.style.fontFamily = textFamily(pageTextOf(styles), 'chords')
  text.style.fontWeight = '600'
  const lift = Math.round(at.size * RAISE)
  const runs = [
    { words: root + letters, size: at.size, down: 0 },
    { words: raised, size: at.size * RAISED, down: -lift },
    { words: bass, size: at.size, down: raised ? lift : 0 },
  ].filter(({ words }) => words)
  for (const { words, size, down } of runs) {
    const run = document.createElementNS(SVG, 'tspan')
    run.setAttribute('font-size', `${Math.round(size)}px`)
    if (down !== 0) run.setAttribute('dy', String(down))
    run.textContent = words
    text.append(run)
  }
  return text
}

const headBottom = (svg: SVGSVGElement): number =>
  Math.max(
    0,
    ...[...svg.querySelectorAll('g.pgHead tspan[y]')].flatMap((line) => {
      const [y = 0] = numbers(line.getAttribute('y'))
      return [...line.querySelectorAll('[font-size]')].map((run) => {
        const [size = 0] = numbers(run.getAttribute('font-size'))
        return y + TEXT_DESCENT * size
      })
    }),
  )

export function listRoomOn(svg: string, { margins }: PageSetup): number {
  const top = /class="page-margin" transform="translate\([\d.]+,? ([\d.]+)\)"/.exec(svg)?.[1]
  return top === undefined ? 0 : Math.max(0, Number(top) - margins.top * PER_MM)
}

function taller(svg: Element, by: number) {
  const [left = 0, top = 0, width = 0, height = 0] = numbers(svg.getAttribute('viewBox'))
  svg.setAttribute('viewBox', `${left} ${top} ${width} ${height + by}`)
}

export function drawChordList(svg: SVGSVGElement, { list, room }: PageList, page: PageSetup) {
  const down = Math.round(room * PER_MM)
  const sheet = svg.querySelector('svg.definition-scale')
  const margin = svg.querySelector('g.page-margin')
  if (!sheet || !margin) throw new Error('A page without its margin group')
  const [, , wide = 0] = numbers(svg.getAttribute('viewBox'))
  const [, , units = 1] = numbers(sheet.getAttribute('viewBox'))
  if (sheet !== svg) taller(svg, (down * wide) / units)
  taller(sheet, down)
  const [left = 0, top = 0] = numbers(margin.getAttribute('transform'))
  margin.setAttribute('transform', `translate(${left}, ${top + down})`)
  const under = headBottom(svg) + CHORD_LIST_GAP * PER_PX
  const group = document.createElementNS(SVG, 'g')
  group.setAttribute('class', 'chord-list')
  group.setAttribute('transform', `translate(0, ${Math.round(under - down)})`)
  const names = list.chords.map((chord) =>
    nameText(
      chord.symbol,
      {
        x: (chord.left + chord.width / 2) * PER_PX,
        y: (chord.top - list.nameSize * NAME_LIFT) * PER_PX,
        size: list.nameSize * PER_PX,
      },
      page,
    ),
  )
  group.append(...names, ...drawnDiagrams(list.chords))
  svg.querySelector('g.pgHead')?.setAttribute('transform', `translate(0, ${-down})`)
  margin.append(group)
}
