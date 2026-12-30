import { describe, expect, it } from 'vitest'
import { barsOf, readDraft, writeDraft, type Draft, type PieceMusic } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import { joinBars, splitBar } from './bars'
import { setTime } from './meters'

const TUNE: PieceMusic = {
  key: 'C',
  meter: '3/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F', 'G C'],
  staves: [{ notes: 'C5/1 D5/1 E5/1 F5/1 G5/1 A5/1 B5/1 A5/1 G5/1 F5/1 E5/1 D5/1' }],
  leadSheet: true,
}
const tune = (change: Partial<PieceMusic> = {}) => readDraft({ ...TUNE, ...change })
const saved = (draft: Draft) => readDraft(writeDraft(draft))
const notes = (draft: Draft) =>
  saved(draft).staves[0]?.notes.map((n) => [n.midi, n.startTick / TICKS_PER_BEAT])
const bars = (draft: Draft) =>
  barsOf(saved(draft))
    .map(({ bar }) => bar.ticks / TICKS_PER_BEAT)
    .join(' ')
const lines = (draft: Draft) => writeDraft(draft).lines

describe('a new time signature moves the bar lines, never the notes', () => {
  it.each([
    ['shorter bars from the start', tune(), 0, '2/4', '2 2 2 2 2 2'],
    ['longer bars from the start', tune(), 0, '4/4', '4 4 4'],
    ['shorter bars from a later one', tune(), 2, '2/4', '3 3 2 2 2'],
    ['a last bar filled up', tune(), 1, '4/4', '3 4 4 4'],
    [
      'up to the next time signature',
      tune({ lines: ['{verse} C F', '{meter=2/4} G C'] }),
      0,
      '4/4',
      '4 2 2 2',
    ],
    [
      'a section keeps its first bar',
      tune({ lines: ['{verse} C F', '{chorus} G C'] }),
      0,
      '4/4',
      '4 2 4 4',
    ],
    ['a repeat keeps its end', tune({ lines: ['{verse} |: C F :|', 'G C'] }), 0, '4/4', '4 2 4 4'],
  ] as const)('%s', (_what, draft, bar, meter, lengths) => {
    const next = setTime(draft, bar, { meter })
    expect(bars(next)).toBe(lengths)
    expect(notes(next)).toEqual(notes(draft))
  })

  it('keeps one chord a bar in a chart that plays its chords, there and back', () => {
    const { staves: _staves, leadSheet: _leadSheet, ...chart } = TUNE
    const longer = setTime(readDraft(chart), 0, { meter: '4/4' })
    expect(lines(longer)).toEqual(TUNE.lines)
    expect(lines(setTime(longer, 0, { meter: '3/4' }))).toEqual(TUNE.lines)
    expect(writeDraft(longer).hands).toEqual(
      writeDraft(readDraft({ ...chart, meter: '4/4' })).hands,
    )
  })

  it('moves the bar lines over hands written by the player', () => {
    const { staves: _staves, leadSheet: _leadSheet, ...chart } = TUNE
    const melody = 'C5/1 D5/1 E5/1 | F5/1 G5/1 A5/1 | B5/1 A5/1 G5/1 | F5/1 E5/1 D5/1'
    const next = setTime(readDraft({ ...chart, hands: { rh: melody } }), 0, {
      meter: '2/4',
    })
    expect(bars(next)).toBe('2 2 2 2 2 2')
    expect(saved(next).hands.rh.map((n) => n.midi)).toEqual([
      72, 74, 76, 77, 79, 81, 83, 81, 79, 77, 76, 74,
    ])
  })
})

describe('a tempo mark stays on its beat', () => {
  const marked = tune({ lines: ['{verse} C {tempo=120 at=1} F', 'G C'] })
  const tempos = (draft: Draft) =>
    barsOf(draft).flatMap(({ bar, start }) =>
      (bar.tempoChanges ?? [])
        .filter((each) => (each.at ?? 0) < bar.ticks)
        .map((each) => (start + (each.at ?? 0)) / TICKS_PER_BEAT),
    )
  it.each([
    ['when its bar joins the one before', joinBars(marked, { from: 0, to: 1 })],
    ['when its bar is split before it', splitBar(marked, 4 * TICKS_PER_BEAT)],
    ['when the bar lines move', setTime(marked, 0, { meter: '2/4' })],
  ])('%s', (_what, next) => {
    expect(tempos(marked)).toEqual([4])
    expect(tempos(next)).toEqual([4])
  })
})
