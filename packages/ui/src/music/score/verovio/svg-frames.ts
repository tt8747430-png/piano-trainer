import {
  blankStaves,
  fontFamily,
  pageNumbered,
  type FrameText,
  type PageTemplate,
} from '@piano/music/notation'
import { namedFamily } from './svg-letters'
import { SVG } from './svg-namespace'
import type { PageSetup } from './toolkit'

const PER_MM = 100
const PER_POINT = (25.4 / 72) * PER_MM
const LINE = 1.25
const FIRST_BASELINE = 0.95
const ANCHOR = { left: 'start', centre: 'middle', right: 'end' } as const

function drawn(tag: string, attributes: Readonly<Record<string, string | number>>): SVGElement {
  const element = document.createElementNS(SVG, tag)
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value))
  return element
}

function wrapped(line: string, room: number, widthOf: (text: string) => number): string[] {
  const rows: string[] = []
  let row = ''
  for (const word of line.split(' ')) {
    const longer = row === '' ? word : `${row} ${word}`
    if (row !== '' && widthOf(longer) > room) {
      rows.push(row)
      row = word
    } else row = longer
  }
  return [...rows, row]
}

function drawText(frame: FrameText, number: number, { width, height, margins }: PageSetup) {
  const { look } = frame
  const size = look.size * PER_POINT
  const weight = look.bold ? '600' : '400'
  const style = look.italic ? 'italic' : 'normal'
  const canvas = document.createElement('canvas').getContext('2d')
  if (canvas)
    canvas.font = `${style} ${weight} ${size}px ${namedFamily(document, fontFamily(look.font))}`
  const widthOf = (text: string) => canvas?.measureText(text).width ?? 0
  const room = (width - margins.left - margins.right) * PER_MM
  const rows = frame.lines.flatMap((line) => wrapped(pageNumbered(line, number), room, widthOf))
  const outer = number % 2 === 1 ? 'right' : 'left'
  const align = frame.align === 'outside' ? outer : frame.align
  const left = margins.left * PER_MM
  const x = { left, centre: left + room / 2, right: left + room }[align]
  const top =
    frame.place === 'head'
      ? (margins.top / 2 + frame.row) * PER_MM
      : (height - margins.bottom / 2 - frame.row) * PER_MM - rows.length * LINE * size
  const text = drawn('text', {
    'font-size': `${size}px`,
    'font-style': style,
    'text-anchor': ANCHOR[align],
  })
  const lines = [look.underline && 'underline', look.strikethrough && 'line-through']
  text.style.textDecorationLine = lines.filter(Boolean).join(' ')
  text.style.fontFamily = fontFamily(look.font)
  text.style.fontWeight = weight
  rows.forEach((row, at) => {
    const line = drawn('tspan', { x, y: top + (FIRST_BASELINE + at * LINE) * size })
    line.style.fontFamily = fontFamily(look.font)
    line.style.fontWeight = weight
    line.textContent = row
    text.append(line)
  })
  return text
}

export function drawFrames(
  svg: SVGSVGElement,
  {
    template,
    texts,
    number,
    page,
  }: {
    readonly template: PageTemplate
    readonly texts: readonly FrameText[]
    readonly number: number
    readonly page: PageSetup
  },
) {
  const { width, height, margins } = page
  const group = drawn('g', { class: 'page-frames' })
  const staves = drawn('g', {
    transform: `translate(${margins.left * PER_MM} ${(margins.top / 2) * PER_MM}) scale(${PER_MM})`,
  })
  const area = {
    width: width - margins.left - margins.right,
    height: height - (margins.top + margins.bottom) / 2,
    staff: page.staffMm,
  }
  for (const { lines, thickness, braces } of blankStaves(template, area))
    staves.append(
      drawn('path', { d: lines, fill: 'none', stroke: 'black', 'stroke-width': thickness }),
      drawn('path', { d: braces, fill: 'black' }),
    )
  group.append(staves, ...texts.map((text) => drawText(text, number, page)))
  if (staves.childElementCount === 0) staves.remove()
  if (group.childElementCount === 0) return
  const sheet = svg.querySelector('svg.definition-scale') ?? svg
  sheet.append(group)
}
