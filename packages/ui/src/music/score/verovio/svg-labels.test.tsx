import { describe, expect, it } from 'vitest'
import { nameSystemsByInstrument } from './svg-labels'

const staff = (top: number) =>
  `<g class="staff">${[0, 1, 2, 3, 4]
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
      staves: ['treble'],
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
