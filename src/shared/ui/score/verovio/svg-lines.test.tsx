import { expect, it } from 'vitest'
import { shiftLines } from './svg-lines'

it('moves a hairpin, an octave line and a bracket sideways by half staff spaces', () => {
  const host = document.createElement('div')
  host.innerHTML = `<svg>
    <g class="octave" data-ho="6vu"></g>
    <g class="bracketSpan" data-ho="-2vu"></g>
    <g class="hairpin" data-ho="1vu"></g>
    <g class="octave"></g>
  </svg>`
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('The lines are drawn')
  shiftLines(svg, 180)
  expect([...svg.querySelectorAll('g')].map((line) => line.getAttribute('transform'))).toEqual([
    'translate(540, 0)',
    'translate(-180, 0)',
    'translate(90, 0)',
    null,
  ])
})
