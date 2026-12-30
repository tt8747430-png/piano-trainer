import { expect, it } from 'vitest'
import { pianoStavesHeard } from './score-tracks'

const right = { hand: 'rh' as const }
const left = { hand: 'lh' as const }
const singer = { hand: 'staff' as const, staff: 0 }

it.each([
  ['a printed piano part, even an empty one', true, [], ['treble', 'bass']],
  ['a hidden accompaniment that plays', false, [singer, right, left], ['treble', 'bass']],
  ['only the hand that plays', false, [singer, left], ['bass']],
  ['no piano in a score for voices alone', false, [singer], []],
])('the mixer lists %s', (_what, printed, notes, staves) => {
  expect(pianoStavesHeard(notes, printed)).toEqual(staves)
})
