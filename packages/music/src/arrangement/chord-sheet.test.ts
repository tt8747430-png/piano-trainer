import { describe, expect, it } from 'vitest'
import { chartToSheet, relayMeter, sheetToChart, type SheetMeter } from './chord-sheet'
import { sheetToText } from './chord-sheet-text'
import { sheetNamed } from './testing'
import type { Chart } from './types'

const barsOf = (text: string) => text.replace(/^.*?: /, '')

describe('a sheet laid into another time signature', () => {
  it.each<[string, SheetMeter, string]>([
    ['C 4/4; verse: C', '3/4', 'C'],
    ['C 4/4; verse: C:2 G:2', '3/4', 'C:2 G:1'],
    ['C 4/4; verse: C:3 G:1', '3/4', 'C:2 G:1'],
    ['C 4/4; verse: C:1 G:3', '3/4', 'C:1 G:2'],
    ['C 4/4; verse: C:2 F:1 G:1', '3/4', 'C:1 F:1 G:1'],
    ['C 3/4; verse: C:2 G:1', '4/4', 'C:3 G:1'],
    ['C 3/4; verse: C:1 F:1 G:1', '4/4', 'C:2 F:1 G:1'],
    ['C 2/4; verse: C:1 G:1', '4/4', 'C:2 G:2'],
    ['C 4/4; verse: C:2 G:2', '6/8', 'C:1 G:1'],
    ['C 4/4; verse: C:8', '3/4', 'C:6'],
  ])('%s in %s is %s', (sheet, meter, bars) => {
    expect(barsOf(sheetToText(relayMeter(sheetNamed(sheet), meter)))).toBe(bars)
  })

  it('leaves a bar of its own length as long as it is', () => {
    expect(barsOf(sheetToText(relayMeter(sheetNamed('C 4/4; verse: G:1 | C'), '3/4')))).toBe(
      'G:1 | C',
    )
  })

  it('keeps every chord, a beat each, where the new bar has fewer beats than chords', () => {
    const packed = sheetNamed('C 4/4; verse: C:1 F:1 G:1 Am:1')
    expect(barsOf(sheetToText(relayMeter(packed, '3/4')))).toBe('C:1 F:1 G:1 Am:1')
  })

  it.each<[string, SheetMeter]>([
    ['C 4/4; verse: C:1 F:1 G:1 Am:1 | C', '2/4'],
    ['C 4/4; verse: C:2 G:1 Am:1 | C', '2/4'],
    ['C 4/4; verse: C:1 F:1 G:1 Am:1 | C', '6/8'],
    ['C 4/4; verse: C:1 F:1 G:1 Am:1 | C', '3/4'],
    ['C 12/8; verse: C:1 F:1 G:1 Am:1 | C', '6/8'],
    ['C 3/4; verse: C:1 F:1 G:1 | C', '2/4'],
  ])('%s keeps its crowded bar through %s and back', (text, meter) => {
    const sheet = sheetNamed(text)
    expect(sheetToText(relayMeter(relayMeter(sheet, meter), sheet.meter))).toBe(sheetToText(sheet))
  })
})

describe('a score taken into the chord player', () => {
  const taken = (chart: Chart) => {
    const sheet = chartToSheet(chart, ['chorus'])
    return sheet && sheetToText(sheet)
  }
  const chartNamed = (text: string) => sheetToChart(sheetNamed(text))

  it.each([
    ['C 4/4; verse: C:2 G:2 | Am', 'C 4/4; chorus: C:2 G:2 | Am'],
    ['C 4/4; verse: D/C7 | D/Cmaj | C/G', 'C 4/4; chorus: D/C7 | D/Cmaj | C/G'],
    ['D 4/4; verse: G:1 | C | F', 'D 4/4; chorus: C | F'],
    ['C 4/4; verse: C | F:2 | G:2 | C', 'C 4/4; chorus: C | F:2 G:2 | C'],
    ['C 4/4; verse: C | G:2', 'C 4/4; chorus: C | G'],
  ])('%s becomes %s', (chart, sheet) => {
    expect(taken(chartNamed(chart))).toBe(sheet)
  })

  it('holds the last chord through a bar that writes none', () => {
    const chart: Chart = {
      ...chartNamed('C 4/4; verse: C | G'),
      sections: [
        {
          systems: [
            [
              ...(chartNamed('C 4/4; verse: C').sections[0]?.systems[0] ?? []),
              { beats: 4, chords: [] },
            ],
          ],
        },
      ],
    }
    expect(taken(chart)).toBe('C 4/4; chorus: C | C')
  })

  it.each(['5/4', '3/8'] as const)('takes no score in %s', (meter) => {
    expect(chartToSheet({ ...chartNamed('C 4/4; verse: C'), meter }, [])).toBeNull()
  })
})
