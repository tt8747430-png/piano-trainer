import { expect, it } from 'vitest'
import { restyleLines, shiftLines } from './svg-lines'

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

it('leaves the hook only at the end a bracket is closed at', () => {
  const hooks = '<polyline points="0,9 0,0 3,0"/><polyline points="90,9 90,0 87,0"/>'
  const host = document.createElement('div')
  host.innerHTML = `<svg>
    <g class="bracketSpan bracket-start">${hooks}</g>
    <g class="bracketSpan bracket-end">${hooks}</g>
  </svg>`
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('The brackets are drawn')
  restyleLines(svg)
  expect([...svg.querySelectorAll('polyline')].map((hook) => hook.getAttribute('points'))).toEqual([
    '0,9 0,0 3,0',
    '90,9 90,0 87,0',
  ])
})
