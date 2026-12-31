import { expect, it } from 'vitest'
import { drawOpenTimes } from './svg-open-time'

const LINES = [0, 180, 360, 540, 720].map((y) => `<path d="M0 ${y} L900 ${y}"/>`).join('')
const sign = (...glyphs: string[]) =>
  `<g class="meterSig">${glyphs.map((glyph) => `<use href="#${glyph}-a" transform="translate(100, 360)"/>`).join('')}</g>`

it('turns a lone nought into an X and leaves 10/8 as it is', () => {
  const holder = document.createElement('div')
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><g class="staff">${LINES}${sign('E080')}${sign('E081', 'E080', 'E088')}</g></svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  drawOpenTimes(svg)
  const crosses = [...svg.querySelectorAll('g.meterSig')].map(
    (each) => each.querySelectorAll('path').length,
  )
  expect(crosses).toEqual([1, 0])
})
