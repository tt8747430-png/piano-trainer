import { describe, expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT, type Hand, type ExtraStaff } from '@piano/music'
import { notate } from './notate'
import { scoreToMei } from './mei'
import { systemScore } from './system-score'
import { stavesInOrder, type TimedMusic, type TimedNote } from './types'

const BAR = 4 * TICKS_PER_BEAT

const extra = (hand: Hand, side: ExtraStaff['side'], bars: ExtraStaff['bars'] = []) => ({
  clef: 'treble' as const,
  extra: { hand, side, bars },
})

const note = (bar: number, hand: TimedNote['hand'], staff?: number): TimedNote => ({
  midi: midi(60),
  spelled: { letter: 'C', accidental: 0 },
  hand,
  ...(staff === undefined ? {} : { staff }),
  startTick: bar * BAR,
  durationTicks: BAR,
})

const music = (staves: TimedMusic['staves'], notes: readonly TimedNote[] = []): TimedMusic => ({
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '4/4',
  bars: [0, 1, 2, 3].map((bar) => ({ startTick: bar * BAR, beats: 4 })),
  notes,
  chords: [],
  ...(staves ? { staves } : {}),
})

describe('an extra piano staff', () => {
  it('stands beside its hand, whatever its place among the other staves', () => {
    expect(
      stavesInOrder(
        [
          {},
          extra('lh', 'below'),
          extra('rh', 'below'),
          {},
          extra('lh', 'above'),
          extra('rh', 'above'),
        ],
        1,
      ),
    ).toEqual(['staff0', 'staff5', 'treble', 'staff2', 'staff4', 'bass', 'staff1', 'staff3'])
  })

  it('is drawn inside the brace of the piano, without a name of its own', () => {
    const score = notate(music([{ clef: 'treble' }, extra('rh', 'below', [{ first: 0, last: 3 }])]))
    const mei = scoreToMei(score, { labels: { staff1: { text: 'Staff 2' } } })
    const brace = mei.slice(mei.indexOf('symbol="brace"'), mei.indexOf('</staffGrp>'))
    expect([...brace.matchAll(/<staffDef n="(\d)"/g)].map(([, n]) => n)).toEqual(['2', '3', '4'])
    expect(mei).not.toContain('Staff 2')
  })

  it('leaves the systems that have none of its bars, and fills the others with empty lines', () => {
    const score = notate(music([extra('lh', 'below', [{ first: 2, last: 2 }])]))
    const staves = (from: number, to: number) => systemScore(score, from, to).staves
    expect(staves(0, 2)).toEqual(['treble', 'bass'])
    expect(staves(2, 4)).toEqual(['treble', 'bass', 'staff0'])
    const rests = score.measures.map((measure) =>
      measure.staves.staff0?.[0]?.events.map((event) => event.kind === 'rest' && event.hidden),
    )
    expect(rests).toEqual([[true], [true], [false], [true]])
  })

  it('never hides music written past its bars', () => {
    const score = notate(
      music([extra('lh', 'below', [{ first: 0, last: 0 }])], [note(1, 'staff', 0)]),
    )
    expect(systemScore(score, 1, 2).staves).toEqual(['treble', 'bass', 'staff0'])
    expect(systemScore(score, 2, 4).staves).toEqual(['treble', 'bass'])
  })

  it('on a whole page is hidden by the engraver, and a resting hand is not', () => {
    const score = notate(music([extra('lh', 'below', [{ first: 2, last: 2 }])], [note(0, 'rh')]))
    const kept = (mei: string) =>
      [...mei.matchAll(/<staff n="(\d)"[^>]*>(.*?)<\/staff>/g)]
        .slice(0, 9)
        .map(([, , inside]) => inside?.includes('<note visible="false"'))
    const page = scoreToMei(score, { hides: 'absent' })
    expect(page).toContain('<scoreDef optimize="true"')
    expect(kept(page)).toEqual([false, true, false, true, true, false, true, true, true])
    expect(kept(scoreToMei(score, { hides: 'empty' }))).not.toContain(true)
    expect(scoreToMei(systemScore(score, 0, 2), { hides: 'absent' })).not.toContain('optimize')
    expect(scoreToMei(score)).not.toContain('optimize')
  })
})
