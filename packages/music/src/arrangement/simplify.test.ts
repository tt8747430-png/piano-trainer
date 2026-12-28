import { describe, expect, it } from 'vitest'
import { chordSymbol, midi, note, TICKS_PER_BEAT } from '@piano/music'
import { easyChart } from './easy-chart'
import { sheetToChart } from './chord-sheet'
import { simplifyChart } from './simplify'
import { sheetNamed } from './testing'
import type { Chart, ChartBar, ChartChord } from './types'

const barsOf = (chart: Chart): readonly ChartBar[] =>
  chart.sections.flatMap((section) => section.systems.flat())

const written = (chart: Chart) =>
  barsOf(chart)
    .map((bar) => bar.chords.map((chord) => `${chordSymbol(chord)}:${chord.beats}`).join(' '))
    .join(' | ')

const chartNamed = (bars: string) => sheetToChart(sheetNamed(`C 4/4; verse: ${bars}`))

const oneBar = (chords: readonly ChartChord[]): Chart => ({
  ...chartNamed('C'),
  sections: [{ systems: [[{ beats: 4, chords }]] }],
})

const SUNG: readonly ChartChord[] = [
  {
    root: note('C'),
    quality: 'maj7',
    beats: 2,
    look: 'bracketed',
    method: 'waltz',
    words: { text: 'Si', hyphen: true, held: 0 },
  },
  {
    root: note('C'),
    quality: 'six',
    bass: note('E'),
    beats: 2,
    look: 'bracketed',
    method: 'waltz',
    words: { text: 'lent', hyphen: false, held: 0 },
  },
]

describe('the simple version of a chart', () => {
  it.each([
    ['Cmaj7 | Am9 | Bm7b5 | G13', 'C:4 | Am:4 | Bm:4 | G:4'],
    ['C/E:2 D/C7:2', 'C:2 D:2'],
    ['C:2 Cmaj7:2', 'C:4'],
    ['C:2 C:2', 'C:2 C:2'],
    ['C:1 C6:1 Am:2', 'C:2 Am:2'],
  ])('%s is %s', (chart, simple) => {
    expect(written(simplifyChart(chartNamed(chart)))).toBe(simple)
  })
})

describe('the easy version of a chart', () => {
  it.each([
    ['Cmaj7 | Am9', 'C:4 | Am:4'],
    ['C/E:2 D/C7:2', 'C:2 D:2'],
  ])('%s is %s', (chart, easy) => {
    expect(written(easyChart(chartNamed(chart)))).toBe(easy)
  })

  it('plays the top line over the roots', () => {
    const key = (name: number, startTick: number) => ({
      midi: midi(name),
      spelled: note('C'),
      startTick,
      durationTicks: TICKS_PER_BEAT,
    })
    const [bar] = barsOf(
      easyChart({
        ...chartNamed('C'),
        sections: [
          {
            systems: [
              [
                {
                  ...(barsOf(chartNamed('C:2 G/B:2'))[0] ?? { beats: 4, chords: [] }),
                  hands: { rh: [key(60, 0), key(64, 0), key(62, TICKS_PER_BEAT)] },
                },
              ],
            ],
          },
        ],
      }),
    )
    expect(bar?.hands?.rh?.map((each) => each.midi)).toEqual([64, 62])
    expect(bar?.hands?.lh?.map((each) => [each.midi, each.startTick / TICKS_PER_BEAT])).toEqual([
      [48, 0],
      [55, 2],
    ])
  })
})

it.each([
  ['simple', simplifyChart],
  ['easy', easyChart],
])('the %s version keeps the words, the brackets and the pattern of each chord', (_, version) => {
  expect(barsOf(version(oneBar(SUNG)))[0]?.chords).toEqual(
    SUNG.map(({ beats, look, method, words }) => ({
      root: note('C'),
      quality: 'maj',
      beats,
      look,
      method,
      words,
    })),
  )
})
