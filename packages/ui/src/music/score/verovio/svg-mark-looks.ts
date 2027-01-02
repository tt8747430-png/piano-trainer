import { beatOf } from './svg-dynamics-line'
import { numbers } from './svg-glyphs'

const LOOKS: readonly (readonly [string, string])[] = [
  ['g.size-75', 'transform-box: fill-box; transform-origin: center; scale: 0.75'],
  ['g.size-125', 'transform-box: fill-box; transform-origin: center; scale: 1.25'],
  ['g.size-150', 'transform-box: fill-box; transform-origin: center; scale: 1.5'],
  ['g.size-200', 'transform-box: fill-box; transform-origin: center; scale: 2'],
  ['g.note.ink-red', 'color: #d92b2b; fill: #d92b2b'],
  ['g.note.ink-blue', 'color: #2563c9; fill: #2563c9'],
  ['g.note.ink-green', 'color: #2f8a3e; fill: #2f8a3e'],
  ['g.note.ink-orange', 'color: #d9731a; fill: #d9731a'],
  [
    'g.dir.erase text',
    'paint-order: stroke; stroke: var(--card, #fff); stroke-width: 60px; stroke-linejoin: round',
  ],
]

const decorationOf = (dir: Element): string =>
  ['underline', 'strike']
    .filter((line) => dir.classList.contains(line))
    .map((line) => (line === 'strike' ? 'line-through' : line))
    .join(' ')

const RUN_ID = /-run\d+-([a-z-]+)$/

function runLookOf(id: string): string {
  const kinds = RUN_ID.exec(id)?.[1]?.split('-') ?? []
  const lines = ['underline', 'strike']
    .filter((line) => kinds.includes(line))
    .map((line) => (line === 'strike' ? 'line-through' : line))
  const font = kinds.includes('sans')
    ? 'var(--font-sans)'
    : kinds.includes('serif')
      ? 'var(--font-score)'
      : ''
  return [
    lines.length > 0 ? `text-decoration: ${lines.join(' ')}` : '',
    font ? `font-family: ${font}` : '',
  ]
    .filter(Boolean)
    .join('; ')
}

const added = (element: Element, look: string) =>
  element.setAttribute('style', [element.getAttribute('style'), look].filter(Boolean).join('; '))

function growFromSign(svg: SVGSVGElement) {
  for (const text of svg.querySelectorAll('g.dynam[class*="size-"] text')) {
    const dynamic = text.closest('g.dynam')
    const beat = beatOf(text)
    if (!dynamic || beat === null) continue
    const [right = 0, down = 0] = numbers(dynamic.getAttribute('transform'))
    const y = Number(text.getAttribute('y')) + down
    added(dynamic, `transform-box: view-box; transform-origin: ${beat + right}px ${y}px`)
  }
}

export function giveMarkLooks(svg: SVGSVGElement) {
  for (const [selector, look] of LOOKS)
    for (const element of svg.querySelectorAll(selector)) added(element, look)
  growFromSign(svg)
  for (const dir of svg.querySelectorAll('g.dir.underline, g.dir.strike'))
    for (const text of dir.querySelectorAll('text'))
      added(text, `text-decoration: ${decorationOf(dir)}`)
  for (const run of svg.querySelectorAll('g.dir tspan.rend[id*="-run"]')) {
    const look = runLookOf(run.id)
    if (look) added(run, look)
  }
}
