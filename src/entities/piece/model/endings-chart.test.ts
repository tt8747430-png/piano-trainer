import { describe, expect, it } from 'vitest'
import { parseChart } from './parse-chart'
import { writeBar } from './write-chart'

describe('an ending that skips a pass, in the song text', () => {
  it('reads [1,3 and writes it back the same', () => {
    const chart = parseChart({
      id: 'x',
      title: 'x',
      kind: 'song',
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} |: C [1,3 F :|x3 [2 G :| C'],
    })
    const [, skipping] = chart.sections.flatMap((section) => section.systems.flat())
    expect(skipping).toMatchObject({ ending: 1, endingTo: 3, endingPasses: [1, 3] })
    expect(skipping && writeBar(skipping, chart.meter)).toContain('[1,3')
  })
})
