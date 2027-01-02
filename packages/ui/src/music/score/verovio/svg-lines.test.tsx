import { expect, it } from 'vitest'
import '@/styles/index.css'
import { restyleLines, shiftLines } from './svg-lines'

it('moves a hairpin, an octave line and a bracket sideways by half staff spaces', () => {
  const host = document.createElement('div')
  host.innerHTML = `<svg>
    <g class="staff"><path d="M0 0 L900 0"/><path d="M0 180 L900 180"/></g>
    <g class="octave" data-ho="6vu"></g>
    <g class="bracketSpan" data-ho="-2vu"></g>
    <g class="hairpin" data-ho="1vu"></g>
    <g class="octave"></g>
  </svg>`
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('The lines are drawn')
  shiftLines(svg)
  expect(
    [...svg.querySelectorAll('g:not(.staff)')].map((line) => line.getAttribute('transform')),
  ).toEqual(['translate(540, 0)', 'translate(-180, 0)', 'translate(90, 0)', null])
})

it('leaves the hook only at the end a bracket is closed at', () => {
  const hooks = '<polyline points="0,9 0,0 3,0"/><polyline points="90,9 90,0 87,0"/>'
  const host = document.createElement('div')
  host.innerHTML = `<svg>
    <g class="bracketSpan bracket-start">${hooks}</g>
    <g class="bracketSpan bracket-end">${hooks}</g>
  </svg>`
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('The brackets are drawn')
  restyleLines([svg])
  expect([...svg.querySelectorAll('polyline')].map((hook) => hook.getAttribute('points'))).toEqual([
    '0,9 0,0 3,0',
    '90,9 90,0 87,0',
  ])
})

const LINE = 'M0 100 L9000 100'

const worded = (at: string, look = 'line', path = LINE) => {
  const host = document.createElement('div')
  host.innerHTML = `<svg>
    <g class="staff"><path d="M0 0 L9000 0"/><path d="M0 180 L9000 180"/><path d="M0 360 L9000 360"/><path d="M0 540 L9000 540"/><path d="M0 720 L9000 720"/></g>
    <g id="a" class="bracketSpan ${look}" data-label="${at}:sim."><title class="labelAttr">${at}:sim.</title><path d="${path}" stroke-width="18"/></g>
  </svg>`
  document.body.append(host)
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('The line is drawn')
  restyleLines([svg])
  const line = svg.querySelector('g.bracketSpan')
  const ends = [...(line?.querySelectorAll('path') ?? [])].map((each) =>
    (each.getAttribute('d')?.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number),
  )
  const text = line?.querySelector('text')
  const width = text?.getBBox().width ?? 0
  host.remove()
  return { ends, x: Number(text?.getAttribute('x')), width, words: line?.textContent }
}

it('breaks a line for its words at the start, in the middle or at the end', () => {
  const start = worded('start')
  expect(start).toMatchObject({ words: 'sim.', x: 0 })
  expect(start.ends).toHaveLength(1)
  expect(start.ends[0]?.[0]).toBeGreaterThan(start.width * 0.95)
  expect(start.width).toBeGreaterThan(300)
  const [left, right] = worded('middle').ends
  expect(left?.[0]).toBe(0)
  expect(right?.[2]).toBe(9000)
  expect((left?.[2] ?? 0) + (right?.[0] ?? 0)).toBeCloseTo(9000, 0)
  const end = worded('end', 'line-dashed')
  expect(end.ends).toHaveLength(1)
  expect(end.x).toBeGreaterThan(end.ends[0]?.[2] ?? Infinity)
})

it('keeps a line too short for its words whole, with the words over it', () => {
  expect(worded('start', 'line', 'M0 100 L300 100').ends).toEqual([[0, 100, 300, 100]])
})

it('draws a line from note to note up to the system end, and its arrow only at the last note', () => {
  const host = document.createElement('div')
  const note = (id: string, x: number) =>
    `<g id="${id}" class="note"><g class="notehead"><use href="#E0A4-x" transform="translate(${x}, 540)"/></g></g>`
  host.innerHTML = `<svg>
    <g class="system"><g class="staff"><path d="M0 360 L9000 360"/><path d="M0 540 L9000 540"/></g>
    ${note('a', 5000)}<g class="gliss note-line arrow from-a"></g></g>
    <g class="system"><g class="staff"><path d="M0 360 L9000 360"/></g>
    ${note('b', 3000)}<g class="gliss note-line arrow to-b"></g></g>
  </svg>`
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('The lines are drawn')
  restyleLines([svg])
  const [left, reached] = [...svg.querySelectorAll('g.gliss')]
  expect(left?.querySelector('path')?.getAttribute('d')).toMatch(/L9000 /)
  expect(left?.querySelector('polygon')).toBeNull()
  expect(reached?.querySelector('polygon')?.getAttribute('points')).toMatch(/^29\d\d/)
})
