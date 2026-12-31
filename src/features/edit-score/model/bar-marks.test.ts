import { expect, it } from 'vitest'
import { passageNumbers } from '@piano/music'
import { barsOf, readDraft, writeDraft } from '@/entities/piece'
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

it('counts the bars of a passage from one, and takes the numbers off again', () => {
  const four = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C C C'],
    hands: { rh: 'C5/4 | C5/4 | C5/4 | C5/4', lh: 'C3/4 | C3/4 | C3/4 | C3/4' },
  })
  const numbers = (draft: typeof four) =>
    [...passageNumbers(barsOf(draft).map(({ bar }) => bar))].map((each) => each.join(':'))
  const counted = markBars(four, { from: 1, to: 3 }, 'counted')
  expect(numbers(counted)).toEqual(['1:1', '2:2', '3:3'])
  expect(numbers(readDraft(writeDraft(counted)))).toEqual(['1:1', '2:2', '3:3'])
  const two = markBars(markBars(four, { from: 0, to: 1 }, 'counted'), { from: 2, to: 3 }, 'counted')
  expect(numbers(two)).toEqual(['0:1', '1:2', '2:1', '3:2'])
  expect(numbers(markBars(two, { from: 0, to: 1 }, 'counted'))).toEqual(['2:1', '3:2'])
  expect(numbers(markBars(counted, { from: 1, to: 1 }, 'counted'))).toEqual(['2:1', '3:2'])
})
