import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { notate, scoreToMei, type StaffId } from '@piano/music/notation'
import { drawFingerings } from './svg-fingers'
import { engrave } from './engine'

it('writes a late substitution where it happens, level with the first finger and joined to it', async () => {
  const [drawn = ''] = await engrave(
    scoreToMei(
      notate({
        key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
        meter: '4/4',
        bars: [
          { startTick: 0, beats: 4 },
          { startTick: 4 * TICKS_PER_BEAT, beats: 4 },
        ],
        notes: [
          {
            midi: midi(81),
            spelled: { letter: 'A', accidental: 0 },
            startTick: 0,
            durationTicks: 5 * TICKS_PER_BEAT,
            hand: 'rh',
            finger: 5,
            marks: { fingerTo: 4, fingerToAfter: 4 * TICKS_PER_BEAT },
          },
        ],
        chords: [],
      }),
      { fingers: true },
    ),
    { scale: 1 },
  )
  const host = document.createElement('div')
  host.innerHTML = drawn
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('No drawing')
  drawFingerings(svg)
  const [first, later] = svg.querySelectorAll('g.fing')
  expect([first, later].map((each) => each?.textContent.trim())).toEqual(['5', '4'])
  expect(later?.querySelector('text')?.getAttribute('y')).toBe(
    first?.querySelector('text')?.getAttribute('y'),
  )
  expect(later?.querySelector('path')).not.toBeNull()
})

const STAFF = [300, 320, 340, 360, 380].map((y) => `<path d="M0 ${y} L900 ${y}"/>`).join('')

const slur = (curve: string) => `<g class="slur"><path d="${curve}"/></g>`
const stem = (staff: StaffId, from: number, to: number, x = 405) =>
  `<g class="staff of-${staff}"><g class="note"><g class="stem"><path d="M${x} ${from} L${x} ${to}"/></g></g></g>`

function heights(drawing: string, numbers: readonly number[]) {
  const host = document.createElement('div')
  const drawn = numbers.map(
    (y, i) =>
      `<g class="fing" id="k-treble-0-${i + 1}-finger0"><text x="400" y="${y}" text-anchor="middle"><tspan font-size="40px">${i + 1}</tspan></text></g>`,
  )
  host.innerHTML = `<svg><g class="system"><g class="measure"><g class="staff">${STAFF}</g>${drawn.join('')}${drawing}</g></g></svg>`
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('No drawing')
  drawFingerings(svg)
  return [...svg.querySelectorAll('g.fing text')].map((text) => Number(text.getAttribute('y')))
}

it.each([
  {
    name: 'takes a chord’s numbers over the slur that would run through one',
    drawing: slur('M100 260 C200 210 600 210 700 260 C600 216 200 216 100 260'),
    numbers: [280, 240],
    moved: -1,
  },
  {
    name: 'takes them under a slur below the staff',
    drawing: slur('M100 420 C200 470 600 470 700 420 C600 464 200 464 100 420'),
    numbers: [430, 470],
    moved: 1,
  },
  {
    name: 'leaves numbers the slur passes clear of',
    drawing: slur('M100 180 C200 130 600 130 700 180 C600 136 200 136 100 180'),
    numbers: [280, 240],
    moved: 0,
  },
  {
    name: 'takes them past the stem of the other voice',
    drawing: stem('treble', 340, 250),
    numbers: [290, 240],
    moved: -1,
  },
  {
    name: 'takes them past a stem that all but touches their side',
    drawing: stem('treble', 340, 250, 414),
    numbers: [290, 240],
    moved: -1,
  },
  {
    name: 'leaves them where a stem of the staff above reaches them',
    drawing: stem('bass', 180, 250),
    numbers: [290, 240],
    moved: 0,
  },
  {
    name: 'leaves them over a stem that ends below them',
    drawing: stem('treble', 380, 310),
    numbers: [290, 240],
    moved: 0,
  },
])('$name', ({ drawing, numbers, moved }) => {
  const [first = 0, second = 0] = heights(drawing, numbers)
  const [from = 0, to = 0] = numbers
  expect(second - first).toBe(to - from)
  expect(Math.sign(first - from)).toBe(moved)
  if (moved < 0) expect(first).toBeLessThan(250)
  if (moved > 0) expect(first - 29).toBeGreaterThan(458)
})
