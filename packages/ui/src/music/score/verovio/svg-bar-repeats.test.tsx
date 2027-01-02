import { expect, it } from 'vitest'
import { numbers } from './svg-glyphs'
import { linesOf, stavesIn } from './svg-staves'
import { asDocument, crotchets, music, printed } from './testing/sample-score'

it.each([
  ['in the middle of a line', []],
  ['at the start of a line', [4]],
])('a four-bar repeat %s stands on the barline in its middle', async (_, systemBreaks) => {
  const score = music(8, crotchets(8), {}, (bar) => (bar === 4 ? { barRepeat: 4 } : {}))
  const [svg = ''] = await printed(score, { systemBreaks })
  const page = asDocument(svg)
  const sign = page.querySelector('g.multiRpt')
  const [x = 0] = numbers(sign?.querySelector('path')?.getAttribute('d') ?? null)
  const [moved = 0] = numbers(sign?.getAttribute('transform') ?? null)
  const barline = linesOf(...stavesIn(page.querySelector('#m-6')))?.left ?? 0
  expect(Math.abs(x + moved - barline)).toBeLessThan(2)
})
