import { describe, expect, it } from 'vitest'
import { midi, note, TICKS_PER_BEAT, type PlacedRest, type PlacedSpan } from '@piano/music'
import { easyChart } from './easy-chart'
import { reharmonize } from './reharmonize'
import type { Chart, ChartBar, PlacedNote } from './types'

const beat = (at: number): number => at * TICKS_PER_BEAT

const held = (key: number, from: number, beats: number, voice?: 2): PlacedNote => ({
  midi: midi(key),
  spelled: note('C'),
  startTick: beat(from),
  durationTicks: beat(beats),
  ...(voice ? { voice } : {}),
})

const chartOf = (
  bars: readonly (readonly PlacedNote[])[],
  rest: Partial<Chart> = {},
  quality: 'maj' | 'min' = 'maj',
): Chart => ({
  key: { tonic: note('C'), minor: false },
  meter: '4/4',
  sections: [
    {
      systems: [
        bars.map((rh): ChartBar => ({
          beats: 4,
          chords: [{ root: note('C'), quality, beats: 4 }],
          hands: { rh, lh: [held(48, 0, 2), held(50, 2, 2)] },
          ossia: { rh: [held(90, 0, 4)] },
        })),
      ],
    },
  ],
  ...rest,
})

const barsOf = (chart: Chart): readonly ChartBar[] =>
  chart.sections.flatMap((section) => section.systems.flat())

const melody = (chart: Chart) =>
  barsOf(chart).map((bar) =>
    (bar.hands?.rh ?? [])
      .map((each) => `${each.midi}@${each.startTick / TICKS_PER_BEAT}`)
      .join(' '),
  )

const inMinor = (chart: Chart): Chart =>
  reharmonize(
    chart,
    chartOf(
      barsOf(chart).map(() => []),
      {},
      'min',
    ),
  )

const VERSIONS: [string, (chart: Chart) => Chart][] = [
  ['the easy version', easyChart],
  ['a new harmony', inMinor],
]

describe.each(VERSIONS)('the tune left by %s', (_, version) => {
  it.each<[string, PlacedNote[][], string[]]>([
    ['the highest of a chord', [[held(60, 0, 1), held(64, 0, 1), held(62, 1, 1)]], ['64@0 62@1']],
    [
      'no note that moves under a held one',
      [[held(72, 0, 4), held(64, 1, 1), held(65, 2, 1)]],
      ['72@0'],
    ],
    [
      'a note that starts as the held one ends',
      [[held(72, 0, 2), held(64, 1, 1), held(65, 2, 1)]],
      ['72@0 65@2'],
    ],
    ['a note above the held one', [[held(60, 0, 4), held(64, 1, 1)]], ['60@0 64@1']],
    ['a repeated note', [[held(60, 0, 2), held(60, 1, 1)]], ['60@0 60@1']],
    [
      'no note under one held from the bar before',
      [[held(72, 2, 4)], [held(64, 1, 1), held(65, 2, 1)]],
      ['72@2', '65@2'],
    ],
  ])('has %s', (_case, bars, tune) => {
    expect(melody(version(chartOf(bars)))).toEqual(tune)
  })

  it('keeps only the slurs, ties, rests and hairpins of the notes it plays', () => {
    const tie: PlacedSpan = { kind: 'tie', hand: 'rh', from: beat(0), to: beat(4) }
    const slur: PlacedSpan = { kind: 'slur', hand: 'rh', from: beat(0), to: beat(4) }
    const lower: PlacedSpan = { kind: 'slur', hand: 'rh', voice: 2, from: beat(1), to: beat(2) }
    const left: PlacedSpan = { kind: 'slur', hand: 'lh', from: beat(0), to: beat(2) }
    const swell: PlacedSpan = {
      kind: 'hairpin',
      form: 'cresc',
      hand: 'rh',
      from: beat(0),
      to: beat(4),
    }
    const rest: PlacedRest = { hand: 'rh', startTick: beat(5), durationTicks: beat(1), marks: {} }
    const played = version(
      chartOf(
        [
          [held(72, 0, 4), held(64, 1, 1, 2), held(65, 2, 1, 2)],
          [held(72, 0, 1), held(67, 2, 1)],
        ],
        {
          spans: [tie, slur, lower, left, swell],
          rests: [rest, { ...rest, voice: 2 }, { ...rest, hand: 'lh' }],
          ossiaSpans: [slur],
        },
      ),
    )
    expect(played.spans).toEqual([tie, slur, swell])
    expect(played.rests).toEqual([rest])
    expect(played.ossiaSpans).toBeUndefined()
    expect(barsOf(played).map((bar) => bar.ossia)).toEqual([undefined, undefined])
  })

  it('drops a tie whose note is not in the tune', () => {
    const tie: PlacedSpan = { kind: 'tie', hand: 'rh', from: beat(0), to: beat(4) }
    const bars = [[held(60, 0, 4), held(64, 0, 4)], [held(60, 0, 4)]]
    expect(version(chartOf(bars, { spans: [tie] })).spans).toBeUndefined()
  })
})

it('leaves a bar whose chords stay as it is written', () => {
  const slur: PlacedSpan = { kind: 'slur', hand: 'lh', from: beat(0), to: beat(2) }
  const chart = chartOf([[held(72, 0, 4), held(64, 1, 1)]], { spans: [slur], ossiaSpans: [slur] })
  expect(reharmonize(chart, chart)).toEqual(chart)
})
