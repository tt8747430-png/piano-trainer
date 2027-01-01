import { afterEach, expect, it } from 'vitest'
import { pageFontFaces } from './page-fonts'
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
