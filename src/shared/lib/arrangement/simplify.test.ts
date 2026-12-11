import { describe, expect, it } from 'vitest'
import { chordSymbol, note, parseChordSymbol } from '@/shared/lib/music'
import { isSimpleChart, simplifyChart } from './simplify'
import type { Chart, ChartBar, ChartChord, ChartSection } from './types'

const chord = (symbol: string, beats: number, method?: string): ChartChord => ({
  ...parseChordSymbol(symbol),
  beats,
  ...(method ? { method } : {}),
})
const bar = (...chords: ChartChord[]): ChartBar => ({
  chords,
  beats: chords.reduce((sum, each) => sum + each.beats, 0),
})
const NONE: ChartBar = { chords: [], beats: 4 }

const chart = (...sections: ChartSection[]): Chart => ({
  key: { tonic: note('G'), minor: false },
  meter: '4/4',
  sections,
})
const lines = (...written: ChartBar[][]): ChartSection => ({ lines: written })

const symbols = (written: Chart) =>
  written.sections.flatMap((section) =>
    section.lines.map((line) => line.map((each) => each.chords.map(chordSymbol).join(' '))),
  )

describe('simplifyChart', () => {
  it('plays every chord as its plain triad, a bar of no chord as it is', () => {
    const written = chart(
      lines(
        [bar(chord('Em7', 2), chord('G/B', 2)), bar(chord('Cmaj7', 4))],
        [NONE, bar(chord('Dsus4', 2), chord('D7', 2))],
      ),
    )
    expect(symbols(simplifyChart(written))).toEqual([
      ['Em G', 'C'],
      ['', 'D'],
    ])
  })

  it('holds a chord on where the next in its bar simplifies to it, as a lead sheet writes it once', () => {
    const written = chart(
      lines([
        bar(chord('C', 1), chord('C/E', 1), chord('Dsus4', 1), chord('D/F#', 1)),
        bar(chord('D7', 4)),
      ]),
    )
    const [bars] = simplifyChart(written).sections.flatMap((section) => section.lines)
    expect(bars?.map((each) => each.chords.map((c) => [chordSymbol(c), c.beats]))).toEqual([
      [
        ['C', 2],
        ['D', 2],
      ],
      [['D', 4]],
    ])
  })

  it('keeps a chord written twice as it is written, and two played by different methods', () => {
    const twice = chart(lines([bar(chord('G', 2), chord('G', 2))]))
    expect(simplifyChart(twice)).toEqual(twice)
    const methods = chart(lines([bar(chord('A7', 2, 't1'), chord('A', 2))]))
    expect(symbols(simplifyChart(methods))).toEqual([['A A']])
  })

  it('keeps a chord symbol’s brackets and its hiding on the plain triad', () => {
    const written = chart(
      lines([
        bar({ ...chord('G7', 2), look: 'bracketed' }, { ...chord('Cmaj7', 2), look: 'hidden' }),
      ]),
    )
    const [bars] = simplifyChart(written).sections.flatMap((section) => section.lines)
    expect(bars?.[0]?.chords.map((c) => [chordSymbol(c), c.look])).toEqual([
      ['G', 'bracketed'],
      ['C', 'hidden'],
    ])
  })

  it('keeps the pedal line as written (ADR 0097)', () => {
    const pedal = [{ tick: 0, kind: 'down' as const }]
    const written = { ...chart(lines([bar(chord('Cmaj7', 4))])), pedal }
    expect(simplifyChart(written).pedal).toEqual(pedal)
  })

  it('keeps every chord’s length and method, each bar’s hands and barlines, each section’s key and meter', () => {
    const hands = { rh: [], lh: [] }
    const section: ChartSection = {
      lines: [[{ ...bar(chord('A7', 3, 't1'), chord('Dm7', 1)), repeatStart: true, hands }]],
      key: { tonic: note('D'), minor: true },
      meter: '3/4',
    }
    expect(simplifyChart(chart(section)).sections).toEqual([
      {
        lines: [
          [
            {
              chords: [
                { root: note('A'), quality: 'maj', beats: 3, method: 't1' },
                { root: note('D'), quality: 'min', beats: 1 },
              ],
              beats: 4,
              repeatStart: true,
              hands,
            },
          ],
        ],
        key: { tonic: note('D'), minor: true },
        meter: '3/4',
      },
    ])
  })

  it('leaves a chart of plain triads as it is', () => {
    const plain = chart(lines([bar(chord('G', 4)), NONE, bar(chord('Em', 2), chord('C', 2))]))
    expect(simplifyChart(plain)).toEqual(plain)
  })
})

describe('isSimpleChart', () => {
  it('is a chart Simplify would not change: plain triads and bars of none alone', () => {
    expect(isSimpleChart(chart(lines([bar(chord('G', 4)), NONE, bar(chord('Am', 4))])))).toBe(true)
    expect(isSimpleChart(chart(lines([NONE])))).toBe(true)
    expect(isSimpleChart(chart(lines([bar(chord('G', 4))], [bar(chord('C/E', 4))])))).toBe(false)
    expect(isSimpleChart(chart(lines([bar(chord('Bdim', 4))])))).toBe(false)
  })

  it('reads every section', () => {
    expect(isSimpleChart(chart(lines([bar(chord('G', 4))]), lines([bar(chord('D7', 4))])))).toBe(
      false,
    )
  })
})
