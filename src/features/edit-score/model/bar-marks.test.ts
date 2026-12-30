import { expect, it } from 'vitest'
import { barsOf, readDraft } from '@/entities/piece'
import { markBars } from './bar-marks'

const FIRST = { from: 0, to: 0 }

it('changes only the barline to a single one', () => {
  const plain = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    hands: { rh: 'C5/4', lh: 'C3/4' },
  })
  const signed = markBars(markBars(plain, FIRST, 'segno'), FIRST, 'ending1')
  const repeated = markBars(markBars(signed, FIRST, 'repeatEnd'), FIRST, 'repeatStart')
  expect(barsOf(markBars(repeated, FIRST, 'plain'))[0]?.bar).toEqual(barsOf(signed)[0]?.bar)
})
