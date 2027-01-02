import { expect, it } from 'vitest'
import { readDraft } from './draft'
import { flowCasts, focusFlow, savedMusic } from './flows'
import { joinMovements } from './join-movements'
import type { PieceMusic } from './music'
import { musicOfSaved } from './saved-music'

const DUET: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [
    { name: 'Flute', notes: 'C5/4' },
    { name: 'Voice', notes: 'E4/2 F4/2' },
  ],
}
const { staves: _both, ...bare } = DUET
const SOLO: PieceMusic = { ...bare, staves: [{ name: 'Voice', notes: 'C4/2 D4/2' }] }

const sung = (music: PieceMusic) =>
  readDraft(music).staves.map((staff) =>
    staff.notes.flatMap((n) => n.lyrics?.map((each) => each?.text) ?? []),
  )

it.each<[string, PieceMusic, PieceMusic]>([
  ['its lyrics', DUET, { ...SOLO, lyrics: ['do re'] }],
  ['its words', DUET, { ...SOLO, words: [{ on: 0, verses: ['do re'] }] }],
  [
    'its lyrics, on the song’s own sung staff',
    { ...DUET, lyrics: ['la la'], lyricsOn: 1 },
    { ...SOLO, lyrics: ['do re'] },
  ],
])('a movement keeps %s on the staff that sings them', (_what, first, second) => {
  const joined = joinMovements([{ music: first }, { music: second }])
  expect(joined && sung(focusFlow(joined, 'f2'))).toEqual([[], ['do', 're']])
})

it('who plays in a movement is still known after a reload', () => {
  const joined = joinMovements([{ music: DUET }, { music: SOLO }])
  const read = joined && musicOfSaved(JSON.parse(JSON.stringify(savedMusic(joined))))
  expect(read && flowCasts(read)).toEqual([
    { id: 'f1' },
    { id: 'f2', players: ['staff1', 'piano'] },
  ])
})
