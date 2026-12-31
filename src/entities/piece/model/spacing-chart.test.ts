import { expect, it } from 'vitest'
import { parseChart } from './parse-chart'
import { writeBar } from './write-chart'

it('keeps the note spacing of a bar and the room above its system in the song text', () => {
  const chart = parseChart({
    id: 'x',
    title: 'x',
    kind: 'song',
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} Sp70 C Sys-1.5 F Sp Sys+4 G'],
  })
  const bars = chart.sections.flatMap((section) => section.systems.flat())
  expect(bars.map(({ noteSpacing, systemRoom }) => [noteSpacing, systemRoom])).toEqual([
    [70, undefined],
    [undefined, -1.5],
    ['layout', 4],
  ])
  expect(bars.map((bar) => writeBar(bar, chart.meter))).toEqual([
    'Sp70 C',
    'Sys-1.5 F',
    'Sp Sys+4 G',
  ])
})
