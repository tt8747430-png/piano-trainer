import { lowestStaffLine } from './balance'

const SVG = 'http://www.w3.org/2000/svg'

const parsed = (svg: string): Document => new DOMParser().parseFromString(svg, 'image/svg+xml')

const marginOf = (page: Document): Element => {
  const margin = page.querySelector('g.page-margin')
  if (!margin) throw new Error('A page without its margin group')
  return margin
}

export interface PageRoom {
  readonly used: number
  readonly free: number
}

export function roomBelow(svg: string, height: number, gap: number): PageRoom {
  const used = lowestStaffLine(svg) + gap
  return { used, free: Math.max(0, height - used) }
}

export function joinPages(above: string, below: string, offset: number): string {
  const page = parsed(above)
  const joined = parsed(below)
  const defs = page.querySelector('defs')
  const known = new Set([...page.querySelectorAll('[id]')].map((each) => each.id))
  for (const symbol of joined.querySelectorAll('defs > *'))
    if (defs && !known.has(symbol.id)) defs.append(page.importNode(symbol, true))
  const moved = page.createElementNS(SVG, 'g')
  moved.setAttribute('class', 'joined')
  moved.setAttribute('transform', `translate(0, ${offset})`)
  for (const child of marginOf(joined).children)
    if (!child.classList.contains('pgFoot')) moved.append(page.importNode(child, true))
  for (const number of moved.querySelectorAll('tspan.num')) number.remove()
  marginOf(page).append(moved)
  return new XMLSerializer().serializeToString(page)
}
