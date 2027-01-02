import { describe, expect, it } from 'vitest'
import { nameSystemsByInstrument } from './svg-labels'

const staff = (top: number) =>
  `<g class="staff of-treble">${[0, 1, 2, 3, 4]
    .map((line) => `<path d="M0 ${top + line * 180} L4000 ${top + line * 180}"/>`)
    .join('')}</g>`

const system = (bar: number, top: number, label: string) =>
  `<g class="system"><g class="labelAbbr"><text x="600" y="${top + 360}"><tspan class="text"><tspan>${label}</tspan></tspan></text></g><g class="measure" id="m-${bar}">${staff(top)}</g></g>`

describe('nameSystemsByInstrument', () => {
  it('labels each system with the instrument its staff plays when the system starts', () => {
    const holder = document.createElement('div')
    holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${system(0, 500, 'Fl.')}${system(4, 2500, 'Fl.')}</svg>`
    const svg = holder.querySelector('svg')
    if (!svg) throw new Error('no svg')
    nameSystemsByInstrument(svg, {
      measures: [0, 1, 2, 3, 4].map((bar) => ({
        startTick: bar * 1920,
        ...(bar === 2
          ? {
              labels: [
                { staff: 'treble', tick: 3840, text: 'Piccolo', kind: 'instrument' },
              ] as const,
            }
          : {}),
      })),
    })
    expect([...svg.querySelectorAll('tspan.text > tspan')].map((each) => each.textContent)).toEqual(
      ['Fl.', 'Piccolo'],
    )
  })
})

it('writes one name in place of a name on two lines, in the middle of its staff', () => {
  const holder = document.createElement('div')
  const second = '<tspan class="lb"/><tspan class="text" x="600" y="1160"><tspan>B</tspan></tspan>'
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${system(0, 500, 'Cl.').replace('</text>', `${second}</text>`)}</svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  nameSystemsByInstrument(svg, {
    measures: [
      {
        startTick: 0,
        labels: [{ staff: 'treble', tick: 0, text: 'Piccolo', kind: 'instrument' }],
      },
    ],
  })
  const name = svg.querySelector('g.labelAbbr text')
  expect(name?.textContent).toBe('Piccolo')
  expect(name?.getAttribute('y')).toBe('1010')
})

it.each([
  ['short', 'Fl.', 'Cl.'],
  ['full', 'Flute', 'Clarinet in B♭'],
])('writes the %s name of the new instrument where the line shows that form', (_, home, now) => {
  const holder = document.createElement('div')
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${system(0, 500, home)}</svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  nameSystemsByInstrument(svg, {
    measures: [
      {
        startTick: 0,
        labels: [{ staff: 'treble', tick: 0, text: 'Clarinet in B♭', kind: 'instrument' }],
      },
    ],
  })
  expect(svg.querySelector('g.labelAbbr text')?.textContent).toBe(now)
})
