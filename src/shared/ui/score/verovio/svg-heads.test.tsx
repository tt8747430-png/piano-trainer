import { expect, it } from 'vitest'
import { headsOf } from './svg-heads'

const SPACE = 180

const glyph = (code: string, x: number) =>
  `<use href="#${code}-x" transform="translate(${x}, 1000) scale(0.72, 0.72)"/>`

it('measures a bracketed accidental from its first bracket to its last', () => {
  const holder = document.createElement('div')
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><g class="note" id="n-treble-0-1-0"><g class="notehead">${glyph('E0A2', 2000)}</g><g class="accid">${glyph('E26A', 1400)}${glyph('E261', 1500)}${glyph('E26B', 1620)}</g></g></svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  const [head] = headsOf(svg, SPACE, (box) => box).heads
  expect(head?.accid?.left).toBe(1400)
  expect(head?.accid?.right).toBeGreaterThan(1620)
})
