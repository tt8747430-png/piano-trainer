import { expect, test } from 'vitest'
import { openingOf } from './opening-of'

const MUSIC = { key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: ['{verse} C G'] } as const

test.each([
  ['the right hand', { hands: { rh: 'C4/4', lh: 'C3/4' } }, 'C4/4'],
  ['the first staff when there are no hands', { staves: [{ notes: 'D4/4' }] }, 'D4/4'],
  ['its clef too', { staves: [{ clef: 'bass', notes: 'D3/4' }] }, 'clef:bass D3/4'],
  ['nothing when only chords are written', {}, undefined],
] as const)('a song opens with %s, as the database keeps it', (_, notes, hand) => {
  expect(openingOf({ ...MUSIC, ...notes })).toEqual({
    opening: '{verse} C G',
    ...(hand ? { openingHand: hand } : {}),
  })
})
