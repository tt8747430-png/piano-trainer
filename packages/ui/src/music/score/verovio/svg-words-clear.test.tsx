import { describe, expect, it } from 'vitest'
import { keepWordsOffFingers } from './svg-words-clear'

const words = (id: string, y: number, said: string, more = '') =>
  `<g class="dir" id="${id}" ${more}><text x="1000" y="${y}" font-size="0px"><tspan font-size="400px">${said}</tspan></text></g>`

const finger = (x: number, y: number) =>
  `<g class="fing"><text x="${x}" y="${y}" text-anchor="middle" font-size="0px"><tspan font-size="300px">3</tspan></text></g>`

const line = (marks: string) => {
  const holder = document.createElement('div')
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><g class="system"><g class="measure"><g class="staff"><path d="M0 1000 L6000 1000"/><path d="M0 1180 L6000 1180"/></g>${marks}</g></g></svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  return svg
}

const downOf = (svg: SVGSVGElement, id: string) =>
  Number(/, (-?\d+)\)/.exec(svg.querySelector(`#${id}`)?.getAttribute('transform') ?? '')?.[1] ?? 0)

describe('words beside finger numbers', () => {
  it('rise clear of a finger their end reaches', () => {
    const svg = line(words('over', 500, 'marcato') + finger(2500, 740))
    keepWordsOffFingers(svg, 'monospace')
    expect(downOf(svg, 'over')).toBeLessThan(-40)
    expect(downOf(svg, 'over')).toBeGreaterThan(-120)
  })

  it('sink clear of a finger under the staff', () => {
    const svg = line(words('under', 2500, 'marcato') + finger(2500, 2210))
    keepWordsOffFingers(svg, 'monospace')
    expect(downOf(svg, 'under')).toBeGreaterThan(40)
  })

  it('stay where no finger is near', () => {
    const svg = line(words('far', 500, 'marcato') + finger(3500, 740) + finger(1500, 1000))
    keepWordsOffFingers(svg, 'monospace')
    expect(svg.querySelector('#far')?.hasAttribute('transform')).toBe(false)
  })

  it('keep the shift the end of the line gave them', () => {
    const svg = line(
      words('moved', 500, 'marcato', 'transform="translate(-300, 0)"') + finger(2200, 740),
    )
    keepWordsOffFingers(svg, 'monospace')
    expect(svg.querySelector('#moved')?.getAttribute('transform')).toMatch(
      /^translate\(-300, -\d+\)$/,
    )
  })

  it('stay where they were dragged', () => {
    const svg = line(words('dragged', 500, 'marcato', 'data-vo="2"') + finger(2500, 740))
    keepWordsOffFingers(svg, 'monospace')
    expect(svg.querySelector('#dragged')?.hasAttribute('transform')).toBe(false)
  })
})
