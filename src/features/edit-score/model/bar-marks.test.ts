import { expect, it } from 'vitest'
import { endingLabel, passageNumbers, playOrder, rehearsalTexts } from '@piano/music'
import { barsOf, readDraft, writeDraft } from '@/entities/piece'
import { addEndings, markBars, setEnding, setRehearsal } from './bar-marks'
import { unrollRepeats } from './bars'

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
  const signed = markBars(markBars(plain, FIRST, 'segno'), FIRST, 'ending2')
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

const HYMN = readDraft({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C C C'],
  hands: { rh: 'C5/4 | C5/4 | C5/4 | C5/4', lh: 'C3/4 | C3/4 | C3/4 | C3/4' },
})
const at = (bar: number) => ({ from: bar, to: bar })
const marks = (draft: typeof HYMN) =>
  barsOf(draft).map(({ bar }) =>
    [bar.ending && endingLabel(bar), bar.barline === 'repeat' && ':|'].filter(Boolean).join(' '),
  )

it('closes an ending with an end repeat when another one follows it', () => {
  const first = markBars(HYMN, at(1), 'ending1')
  expect(marks(first)).toEqual(['', '1. :|', '', ''])
  const second = markBars(first, at(2), 'ending2')
  expect(marks(second)).toEqual(['', '1. :|', '2.', ''])
  expect(marks(markBars(second, at(3), 'ending3'))).toEqual(['', '1. :|', '2. :|', '3.'])
})

it('writes a pair of endings at once, then the next one', () => {
  const pair = addEndings(HYMN, at(1))
  expect(marks(pair)).toEqual(['', '1. :|', '2.', ''])
  expect(marks(addEndings(pair, at(3)))).toEqual(['', '1. :|', '2. :|', '3.'])
})

it('plays one ending for verses one to four and another for the fifth', () => {
  const four = setEnding(HYMN, at(1), { ending: 1, endingTo: 4 })
  const five = setEnding(four, at(2), { ending: 5, endingText: 'Last "verse"' })
  expect(marks(five)).toEqual(['', '1.–4. :|', 'Last "verse"', ''])
  const saved = readDraft(writeDraft(five))
  expect(marks(saved)).toEqual(marks(five))
  expect(playOrder(barsOf(saved).map(({ bar }) => bar))).toEqual([0, 1, 0, 1, 0, 1, 0, 1, 0, 2, 3])
})

it('replaces an ending for several times with a single one', () => {
  const several = setEnding(HYMN, at(1), { ending: 1, endingTo: 3 })
  expect(marks(markBars(several, at(1), 'ending2'))[1]).toBe('2. :|')
})

it('chooses the count of a rehearsal mark and its place, and takes the mark off', () => {
  const printed = (draft: typeof HYMN) => [
    ...rehearsalTexts(
      barsOf(draft).map(({ bar }) => bar),
      false,
    ).values(),
  ]
  const lettered = [0, 1, 2, 3].reduce(
    (draft, bar) => markBars(draft, at(bar), 'rehearsalMark'),
    HYMN,
  )
  expect(printed(lettered)).toEqual(['A', 'B', 'C', 'D'])
  const placed = setRehearsal(lettered, 1, { count: 'letters', from: 5 })
  expect(printed(placed)).toEqual(['A', 'E', 'F', 'G'])
  const numbered = setRehearsal(placed, 2, { count: 'numbers' })
  expect(printed(numbered)).toEqual(['A', 'E', '1', 'F'])
  expect(printed(markBars(numbered, at(1), 'rehearsalMark'))).toEqual(['A', '1', 'B'])
  expect(setRehearsal(HYMN, 0, { count: 'numbers' })).toBe(HYMN)
})

it('keeps a rehearsal mark on the first pass alone when the repeats are written out', () => {
  const marked = setRehearsal(markBars(HYMN, at(0), 'rehearsalMark'), 0, {
    count: 'numbers',
    from: 5,
  })
  const played = barsOf(unrollRepeats(markBars(marked, at(1), 'repeatEnd')))
  expect(played.map(({ bar }) => bar.rehearsalMark?.from)).toEqual([5, ...Array(5).fill(undefined)])
})
