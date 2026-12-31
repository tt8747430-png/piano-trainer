import { expect, it } from 'vitest'
import { liftBarNumbers, placePassageNumbers } from './svg-bar-numbers'

function numberUnder(curve: string): number {
  const host = document.createElement('div')
  host.innerHTML = `<svg><g class="system"><g class="mNum"><text x="100" y="50" text-anchor="middle"><tspan font-size="20px">4</tspan></text></g><g class="slur"><path d="${curve}"/></g></g></svg>`
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('No drawing')
  liftBarNumbers(svg, 'none')
  return Number(svg.querySelector('g.mNum text')?.getAttribute('y'))
}

it('lifts a printed bar number over the slur it would touch', () => {
  expect(numberUnder('M0,45 C50,45 150,45 200,45')).toBe(40)
})

it('leaves a number a slur passes well clear of', () => {
  expect(numberUnder('M0,-60 C50,-60 150,-60 200,-60')).toBe(50)
})

it('centres a passage number over its bar, clear of the slur', () => {
  const host = document.createElement('div')
  host.innerHTML = `<svg><g class="system"><g class="measure"><g class="staff"><path d="M0 100 L400 100"/><path d="M0 110 L400 110"/></g><g id="bm-0-counted"><text x="290" y="80" text-anchor="middle"><tspan font-size="20px">3</tspan></text></g><g class="slur"><path d="M100,75 C150,75 250,75 300,75"/></g></g></g></svg>`
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('No drawing')
  placePassageNumbers(svg)
  const text = svg.querySelector('#bm-0-counted text')
  expect([text?.getAttribute('x'), text?.getAttribute('y')].map(Number)).toEqual([200, 70])
})
