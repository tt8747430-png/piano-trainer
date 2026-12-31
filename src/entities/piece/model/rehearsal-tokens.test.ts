import { expect, it } from 'vitest'
import { musicOfBars } from './flow-split'
import { parseChart } from './parse-chart'
import { writeBar } from './write-chart'

const song = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
} as const
const barsOfLine = (line: string) => {
  const chart = parseChart({ ...song, id: 'x', title: 'x', kind: 'song', lines: [line] })
  return chart.sections.flatMap((section) => section.systems.flat())
}

it.each([
  ['Reh', { count: 'letters' }],
  ['Reh:C', { count: 'letters', from: 3 }],
  ['Reh:AA', { count: 'letters', from: 27 }],
  ['Reh:#', { count: 'numbers' }],
  ['Reh:5', { count: 'numbers', from: 5 }],
  ['Reh:bar', { count: 'bars' }],
])('reads %s and writes it back the same', (token, rehearsalMark) => {
  const [bar] = barsOfLine(`{verse} ${token} C`)
  expect(bar).toMatchObject({ rehearsalMark })
  expect(bar && writeBar(bar, '4/4')).toBe(`${token} C`)
})

it('keeps the marks of a passage as the song prints them', () => {
  const music = { ...song, lines: ['{verse} Reh C Reh:# D Reh E Reh:# F Reh:bar G'] }
  expect(musicOfBars(music, { from: 2, to: 4 }).lines.join(' ')).toMatch(
    /Reh:B E Reh:2 F Reh:bar G/,
  )
})
