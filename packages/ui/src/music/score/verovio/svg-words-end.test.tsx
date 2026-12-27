import { describe, expect, it } from 'vitest'
import { keepWordsInLine } from './svg-words-end'

const words = (id: string, x: number, said: string, more = '') =>
  `<g class="dir" id="${id}" ${more}><text x="${x}" y="2600" font-size="0px"><tspan font-size="400px">${said}</tspan></text></g>`

const line = (marks: string) => {
  const holder = document.createElement('div')
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><g class="system"><g class="measure"><g class="staff"><path d="M0 1000 L6000 1000"/><path d="M0 1180 L6000 1180"/></g>${marks}</g></g></svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  return svg
}

const shiftOf = (svg: SVGSVGElement, id: string) =>
  svg.querySelector(`#${id}`)?.getAttribute('transform') ?? null

describe('words near the end of a line', () => {
  it('move left by what would pass the last barline', () => {
    const svg = line(words('long', 5000, 'peu à peu cresc.') + words('short', 5000, 'dim.'))
    keepWordsInLine(svg, 'monospace')
    const [left = 0] = (shiftOf(svg, 'long') ?? '').match(/-?\d+/g)?.map(Number) ?? []
    expect(left).toBeLessThan(-2700)
    expect(left).toBeGreaterThan(-3000)
    expect(shiftOf(svg, 'short')).toBeNull()
  })

  it('keep the height a hairpin gave them', () => {
    const svg = line(words('low', 5500, 'dim. molto', 'transform="translate(0, 200)"'))
    keepWordsInLine(svg, 'monospace')
    expect(shiftOf(svg, 'low')).toMatch(/^translate\(-\d+, 200\)$/)
  })

  it('stay at the barline when they already end there', () => {
    const svg = line(words('jump', 5990, 'D.C. al Fine'))
    svg.querySelector('#jump text')?.setAttribute('text-anchor', 'end')
    keepWordsInLine(svg, 'monospace')
    expect(shiftOf(svg, 'jump')).toBeNull()
  })

  it('stay where the owner dragged them', () => {
    const svg = line(words('dragged', 5800, 'cresc. molto', 'data-ho="2"'))
    keepWordsInLine(svg, 'monospace')
    expect(shiftOf(svg, 'dragged')).toBeNull()
  })
})
