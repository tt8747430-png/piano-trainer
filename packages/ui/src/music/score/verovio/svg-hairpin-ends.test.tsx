import { expect, it } from 'vitest'
import { dropHairpinStubs } from './svg-hairpin-ends'

const NOTE =
  '<g class="note"><g class="notehead"><use transform="translate(1000, 200) scale(1, 1)"></use></g></g>'

const drawn = (hairpins: string, events = NOTE) => {
  const host = document.createElement('div')
  host.innerHTML = `<svg><g class="system"><g class="measure">
    <g class="staff"><path d="M0 0 L3000 0"/><path d="M0 100 L3000 100"/></g>
    ${events}
    ${hairpins}
  </g></g></svg>`
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('The score is drawn')
  dropHairpinStubs(svg)
  return [...svg.querySelectorAll('g.hairpin')].map(({ id }) => id)
}
const hairpin = (id: string, from: number, to: number) =>
  `<g class="hairpin" id="${id}"><polyline points="${to},480 ${from},500 ${to},520"></polyline></g>`

it('drops the end of a hairpin that only reaches a line’s first note', () => {
  expect(drawn(hairpin('stub', 850, 1050))).toEqual([])
})

it('keeps a hairpin that goes on into the line, and a short one of its own', () => {
  expect(drawn(hairpin('goes-on', 850, 2400) + hairpin('short', 1000, 1300))).toEqual([
    'goes-on',
    'short',
  ])
})

it('keeps a short hairpin in a line of repeated bars', () => {
  const repeat = '<g class="mRpt"><use transform="translate(1000, 200) scale(1, 1)"></use></g>'
  expect(drawn(hairpin('short', 1000, 1300), repeat)).toEqual(['short'])
})
