import { describe, expect, it } from 'vitest'
import { notate } from './notate'
import { scoreToMei } from './mei'
import { stavesInOrder, type TimedMusic } from './types'

const music: TimedMusic = {
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '4/4',
  bars: [{ startTick: 0, beats: 4 }],
  notes: [],
  chords: [],
  staves: [{ clef: 'treble' }, { clef: 'treble' }],
}

describe('where the piano stands among the staves', () => {
  it.each([
    [undefined, ['staff0', 'staff1', 'treble', 'bass']],
    [0, ['treble', 'bass', 'staff0', 'staff1']],
    [1, ['staff0', 'treble', 'bass', 'staff1']],
    [9, ['staff0', 'staff1', 'treble', 'bass']],
  ])('with %s staves above it', (pianoAt, order) => {
    expect(stavesInOrder(music.staves ?? [], pianoAt)).toEqual(order)
    const score = notate({ ...music, ...(pianoAt === undefined ? {} : { pianoAt }) })
    expect(score.staves).toEqual(order)
    const mei = scoreToMei(score)
    const head = mei.slice(0, mei.indexOf('</scoreDef>'))
    expect([...head.matchAll(/<staffDef n="(\d)"/g)].map(([, n]) => n)).toEqual([
      '1',
      '2',
      '3',
      '4',
    ])
    expect(head.slice(0, head.indexOf('symbol="brace"')).match(/<staffDef/g)?.length ?? 0).toBe(
      order.indexOf('treble'),
    )
  })

  it('no bracket runs across the piano', () => {
    const score = notate(
      { ...music, pianoAt: 1 },
      { brackets: [{ staves: ['staff0', 'staff1'], barlinesJoined: true }] },
    )
    expect(scoreToMei(score)).not.toContain('symbol="bracket"')
  })
})
