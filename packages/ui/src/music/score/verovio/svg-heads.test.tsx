import { expect, it } from 'vitest'
import { chosenParts } from './svg-chosen'
import { headsOf } from './svg-heads'

const SPACE = 180

const glyph = (code: string, x: number, y = 1000) =>
  `<use href="#${code}-x" transform="translate(${x}, ${y}) scale(0.72, 0.72)"/>`

function drawn(inner: string): SVGSVGElement {
  const holder = document.createElement('div')
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${inner}</svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  return svg
}

it('measures a bracketed accidental from its first bracket to its last', () => {
  const svg = drawn(
    `<g class="note" id="n-treble-0-1-0"><g class="notehead">${glyph('E0A2', 2000)}</g><g class="accid">${glyph('E26A', 1400)}${glyph('E261', 1500)}${glyph('E26B', 1620)}</g></g>`,
  )
  const [head] = headsOf(svg, SPACE, (box) => box).heads
  expect(head?.accid?.left).toBe(1400)
  expect(head?.accid?.right).toBeGreaterThan(1620)
})

it('puts the tip of a chord’s stem past its last note, whichever way it goes', () => {
  const note = (index: number, y: number) =>
    `<g class="note" id="n-treble-0-0-${index}"><g class="notehead">${glyph('E0A4', 100, y)}</g></g>`
  const tipOf = (from: number, to: number) =>
    headsOf(
      drawn(
        `<g class="chord">${note(0, 1000)}${note(1, 640)}<g class="stem"><path d="M110 ${from} L110 ${to}"/></g></g>`,
      ),
      SPACE,
      (box) => box,
    ).columns[0]?.tip
  expect(tipOf(640, 1700)).toMatchObject({ y: 1700, up: false })
  expect(tipOf(1000, 0)).toMatchObject({ y: 0, up: true })
})

it('neither lists nor chooses the notes of a cue, only the rest below them', () => {
  const svg = drawn(
    `<g class="staff"><g class="layer cue"><g class="note" id="n-staff1-0-1-0"><g class="notehead">${glyph('E0A4', 100)}</g></g></g><g class="layer"><g class="mRest" id="r-staff1-0-2"/></g></g>`,
  )
  expect(headsOf(svg, SPACE, (box) => box).heads).toEqual([])
  const chosen = chosenParts(svg, { staves: ['staff1'], from: 0, to: 1 }, null)
  expect(chosen.map((each) => each.id)).toEqual(['r-staff1-0-2'])
})

it('lights every head of a held note, past the beat that was chosen', () => {
  const note = (tick: number) =>
    `<g class="note" id="n-treble-${tick}-1-0"><g class="notehead">${glyph('E0A4', 100)}</g></g>`
  const svg = drawn(`<g class="staff"><g class="layer">${note(0)}${note(48)}${note(96)}</g></g>`)
  const chosen = chosenParts(svg, { staves: ['treble'], from: 48, to: 49 }, null, {
    tied: new Set(['n-treble-0-1-0']),
  })
  expect(chosen.map((each) => each.id)).toEqual(['n-treble-0-1-0', 'n-treble-48-1-0'])
})
