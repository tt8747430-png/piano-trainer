import { afterEach, expect, it } from 'vitest'
import { pageFontFaces, setPageText } from './page-fonts'
import { svgElement } from './svg-namespace'

const added: Element[] = []
afterEach(() => {
  for (const each of added.splice(0)) each.remove()
})

it('reads the page’s fonts beside a style sheet of another site', async () => {
  const foreign = document.createElement('style')
  const font = document.createElement('style')
  font.textContent = `@font-face { font-family: 'Kept'; src: url("data:font/woff2;base64,AAAA") }`
  added.push(foreign, font)
  document.head.append(foreign, font)
  if (!foreign.sheet) throw new Error('The style sheet is not in the page')
  Object.defineProperty(foreign.sheet, 'cssRules', {
    get: () => {
      throw new DOMException('Another site', 'SecurityError')
    },
  })
  const svg = svgElement(document, 'svg')
  const text = svgElement(document, 'text')
  text.textContent = 'A'
  text.style.fontFamily = 'Kept'
  svg.append(text)
  expect(await pageFontFaces(svg)).toContain('Kept')
})

it('makes a chord symbol smaller for the next one in its row, not for the numeral under it', async () => {
  const holder = document.createElement('div')
  const harm = (x: number, y: number, said: string) =>
    `<g class="harm"><text x="${x}" y="${y}" font-size="0px"><tspan font-size="400px">${said}</tspan></text></g>`
  holder.innerHTML = `<svg width="600" height="200" viewBox="0 0 6000 2000"><g class="system">${[
    harm(100, 500, 'Cmaj7'),
    harm(100, 1800, 'Imaj7'),
    harm(3000, 500, 'B♭m7♭5'),
    harm(3000, 1800, 'vii'),
    harm(3600, 500, 'E♭7'),
  ].join('')}</g></svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  await setPageText(svg, { width: 6000 })
  const sizes = [...svg.querySelectorAll('tspan')].map((run) => run.getAttribute('font-size'))
  expect(sizes.map((size) => size === '400px')).toEqual([true, true, false, true, true])
})
