import { expect, it } from 'vitest'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { NotationLayout, TimedMusic } from './types'

const music: TimedMusic = {
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '4/4',
  bars: [{ startTick: 0, beats: 4 }],
  notes: [],
  chords: [],
  staves: [{ clef: 'treble' }, { clef: 'treble' }, { clef: 'treble' }, { clef: 'bass' }],
}
const CHOIR = ['staff1', 'staff2', 'staff3'] as const

const bracketed = (layout: NotationLayout) => {
  const mei = scoreToMei(notate(music, layout))
  const [, group] = /<staffGrp symbol="bracket"([^]*?)<\/staffGrp>/.exec(mei) ?? []
  return (
    group && {
      joined: group.startsWith(' bar.thru="true"'),
      staves: [...group.matchAll(/<staffDef n="(\d)"/g)].map(([, n]) => Number(n)),
    }
  )
}

it.each<[string, NotationLayout, ReturnType<typeof bracketed>]>([
  ['no group', {}, undefined],
  [
    'a choir, its barlines apart',
    { brackets: [{ staves: CHOIR }] },
    { joined: false, staves: [2, 3, 4] },
  ],
  [
    'instruments, their barlines joined',
    { brackets: [{ staves: CHOIR, barlinesJoined: true }] },
    { joined: true, staves: [2, 3, 4] },
  ],
  [
    'a closed choir, the staves that are left',
    { brackets: [{ staves: CHOIR }], condensed: [['staff1', 'staff2']] },
    { joined: false, staves: [2, 3] },
  ],
  [
    'one staff of a choir',
    { brackets: [{ staves: CHOIR }], staves: ['staff0', 'staff2'] },
    undefined,
  ],
  ['staves apart from each other', { brackets: [{ staves: ['staff0', 'staff2'] }] }, undefined],
])('brackets %s', (_what, layout, expected) => {
  expect(bracketed(layout)).toEqual(expected)
})
