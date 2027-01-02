import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { ledgersOf } from './svg-ledgers'
import { music, note, onScreen } from './testing/sample-score'

it('gives a note only its own ledger lines, never those of the other staff', async () => {
  const score = music(1, [
    note(0, 4),
    note(0, 4, { midi: midi(64), hand: 'lh', spelled: { letter: 'E', accidental: 0 } }),
  ])
  const { host } = await onScreen(score)
  const lines = (staff: string) =>
    [...host.querySelectorAll(`g.note[id^="n-${staff}-"]`)].map((each) => ledgersOf(each).length)
  expect({ treble: lines('treble'), bass: lines('bass') }).toEqual({ treble: [0], bass: [2] })
})
