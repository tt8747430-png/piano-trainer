import { describe, expect, it } from 'vitest'
import { alignDynamicsLines } from './svg-dynamics-line'

const staff = (top: number) =>
  `<g class="staff">${[0, 1, 2, 3, 4]
    .map((line) => `<path d="M0 ${top + line * 180} L4000 ${top + line * 180}"/>`)
    .join('')}</g>`

const page = (marks: string) => {
  const holder = document.createElement('div')
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g class="system"><g class="measure">${staff(1000)}${staff(3000)}${marks}</g></g></svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  return svg
}

describe('alignDynamicsLines', () => {
  it('puts p, its crescendo and f on one line between the staves', () => {
    const svg = page(
      `<g class="dynam" id="p"><use xlink:href="#E520" transform="translate(100, 2100) scale(0.72, 0.72)"/></g>` +
        `<g class="hairpin" id="h"><polyline points="2000,2400 400,2300 2000,2200"/></g>` +
        `<g class="dynam" id="f"><use xlink:href="#E522" transform="translate(2100, 2250) scale(0.72, 0.72)"/></g>`,
    )
    alignDynamicsLines(svg)
    expect(svg.querySelector('#p')?.getAttribute('transform')).toBe('translate(0, 281)')
    expect(svg.querySelector('#h')?.getAttribute('transform')).toBeNull()
    expect(svg.querySelector('#f')?.getAttribute('transform')).toBe('translate(0, 131)')
  })

  it('moves the words under a hairpin down with it, and leaves words clear of it alone', () => {
    const words = (id: string, x: number) =>
      `<g class="dir" id="${id}"><text x="${x}" y="2600" font-size="0px"><tspan font-size="405px">dim.</tspan></text></g>`
    const svg = page(
      `<g class="hairpin" id="h"><polyline points="400,2200 2000,2100 400,2000"/></g>` +
        `<g class="dynam" id="f"><use xlink:href="#E522" transform="translate(2100, 2381) scale(0.72, 0.72)"/></g>` +
        words('under', 300) +
        words('clear', 3000),
    )
    alignDynamicsLines(svg)
    expect(svg.querySelector('#h')?.getAttribute('transform')).toBe('translate(0, 200)')
    expect(svg.querySelector('#under')?.getAttribute('transform')).toBe('translate(0, 200)')
    expect(svg.querySelector('#clear')?.getAttribute('transform')).toBeNull()
  })

  it('leaves a dynamic the owner dragged where it was put', () => {
    const svg = page(
      `<g class="dynam" id="p" data-vo="-2"><use xlink:href="#E520" transform="translate(100, 2100) scale(0.72, 0.72)"/></g>` +
        `<g class="dynam" id="f"><use xlink:href="#E522" transform="translate(600, 2250) scale(0.72, 0.72)"/></g>`,
    )
    alignDynamicsLines(svg)
    expect(svg.querySelector('#p')?.getAttribute('transform')).toBeNull()
    expect(svg.querySelector('#f')?.getAttribute('transform')).toBeNull()
  })
})
