import type { ExtraStaff } from '@piano/music'
import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft } from './draft'
import { addFlow, savedMusic } from './flows'
import { musicOfBars } from './flow-split'
import { joinMovements } from './join-movements'
import { musicOfSaved } from './saved-music'
import { playersOf } from './players'
import { playerStaves } from './types'
import { rebarred } from './rebar'
import { runsWith, runsWithout } from './extra-staves'
import type { PieceMusic } from './music'

const extra: ExtraStaff = { hand: 'rh', side: 'above', bars: [{ first: 1, last: 2 }] }

const music: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C C C'],
  hands: { rh: 'C5/4 | C5/4 | C5/4 | C5/4', lh: 'C3/4 | C3/4 | C3/4 | C3/4' },
  staves: [{ extra, notes: 'r/4 | E6/4 | r/4 | r/4' }],
}

const barsOfExtra = (each: Pick<PieceMusic, 'staves'>) => each.staves?.[0]?.extra?.bars

describe('an extra piano staff for some bars', () => {
  it('belongs to the piano, and is not where the lyrics go', () => {
    expect(playersOf(music).map(playerStaves)).toEqual([['staff0', 'treble', 'bass']])
    expect(readDraft(music).lyricsOn).toBe('rh')
    expect(readDraft({ ...music, leadSheet: true }).leadSheet).toBe(false)
  })

  it('is saved and read back as it was', () => {
    const written = writeDraft(readDraft(music))
    expect(written.staves?.[0]?.extra).toEqual(extra)
    expect(musicOfSaved(savedMusic(written))).toEqual(written)
  })

  it.each([
    ['a bar put in before', [[], [0], [1], [2], [3]], [{ first: 2, last: 3 }]],
    ['a bar put in the middle', [[0], [1], [], [2], [3]], [{ first: 1, last: 3 }]],
    ['its first bar deleted', [[0], [2], [3]], [{ first: 1, last: 1 }]],
    ['all its bars deleted', [[0], [3]], []],
  ])('keeps its bars with %s', (_what, held, bars) => {
    expect(rebarred(readDraft(music), held).staves[0]?.extra?.bars).toEqual(bars)
  })

  it('goes with its bars into a cut-out, and is empty in a new movement', () => {
    expect(barsOfExtra(musicOfBars(music, { from: 2, to: 3 }))).toEqual([{ first: 0, last: 0 }])
    expect(barsOfExtra(addFlow(music))).toEqual([])
  })

  it('lets a movement with one join a movement without', () => {
    const { staves: _none, ...plain } = music
    const joined = joinMovements([{ music: plain }, { music }])
    expect(joined && barsOfExtra(joined)).toEqual([])
    expect(joined?.flow?.after.map((flow) => barsOfExtra(flow.music))).toEqual([extra.bars])
  })

  it('grows and is cut by bars', () => {
    expect(runsWith([{ first: 1, last: 2 }], { first: 3, last: 5 })).toEqual([
      { first: 1, last: 5 },
    ])
    expect(runsWithout([{ first: 1, last: 5 }], { first: 2, last: 3 })).toEqual([
      { first: 1, last: 1 },
      { first: 4, last: 5 },
    ])
  })
})
