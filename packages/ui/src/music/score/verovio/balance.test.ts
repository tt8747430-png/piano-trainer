import { expect, it } from 'vitest'
import { firstBarOver, lowestStaffLine } from './balance'

const line = (y: number) => `<path d="M0 ${y} L900 ${y}"/>`
const system = (bar: number, y: number, attributes = '') =>
  `<g id="s${bar}" class="system"${attributes}><g id="m-${bar}" class="measure">${line(y)}<g class="barLine"><path d="M900 0"/></g></g></g>`
const page = [system(0, 1000), system(1, 2000), system(2, 3000)].join('')
const bars = (systemRoom: number) => [{}, { systemRoom }, {}]

it('sends the systems a moved one pushes off the page to the next page', () => {
  const limits = { space: 100, height: 3500 }
  expect(firstBarOver(page, bars(4), limits)).toBeUndefined()
  expect(firstBarOver(page, bars(8), limits)).toBe(2)
})

it('finds the lowest staff line where its system was moved to', () => {
  expect(
    lowestStaffLine(system(0, 1000, ' transform="translate(0, 500)" data-moved-by="500"')),
  ).toBe(1500)
})
