import { expect, it } from 'vitest'
import { unitNote } from '@/shared/lib/music'
import { drawUnitDots } from './svg-unit-dots'

it('writes a dotted tempo note with a dot that can be seen, and the rest at its own height', () => {
  const holder = document.createElement('div')
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><g class="tempo"><text><tspan font-size="405px">${unitNote('4.')} = ${unitNote('4')}</tspan></text></g></svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  drawUnitDots(svg)
  const line = svg.querySelector('tspan')
  expect(line?.textContent).toBe(`${unitNote('4')}. = ${unitNote('4')}`)
  expect(line?.querySelectorAll('tspan')).toHaveLength(2)
  expect(line?.querySelector('tspan')?.textContent).toBe('.')
  const lifts = [...(line?.querySelectorAll('tspan') ?? [])].map((each) =>
    parseFloat(each.getAttribute('dy') ?? '0'),
  )
  expect(lifts.reduce((sum, each) => sum + each, 0)).toBe(0)
})
