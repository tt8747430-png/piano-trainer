import { expect, it } from 'vitest'
import {
  endingLabel,
  passageNumbers,
  playOrder,
  rehearsalTexts,
  TICKS_PER_BEAT,
} from '@piano/music'
import { barsOf, readDraft, writeDraft } from '@/entities/piece'
import {
  addEndings,
  BARLINE_CHOICES,
  canMarkBars,
  ENDING_CHOICES,
  hasBarMark,
  JUMP_CHOICES,
  JUMP_PLACE_CHOICES,
  markBars,
  REPEAT_BAR_CHOICES,
  setEnding,
  setRehearsal,
} from './bar-marks'
import { commandState } from './commands'
import { createEditorStore } from './store'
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

const written = (rh: string, bars: number) =>
  readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: [`{verse} ${Array.from({ length: bars }, () => '_').join(' ')}`],
    hands: { rh, lh: Array.from({ length: bars }, () => 'r/4').join(' | ') },
  })
const runs = (draft: typeof HYMN) =>
  barsOf(draft).map(({ bar }) => bar.multiRest ?? (bar.barRepeat ? `%${bar.barRepeat}` : 0))
const sounding = (draft: typeof HYMN) =>
  draft.hands.rh.map((n) => [n.startTick / TICKS_PER_BEAT, n.durationTicks / TICKS_PER_BEAT])

it('ends a held note where a multi-bar rest begins', () => {
  const rested = markBars(written('C5/8 | r/4 | r/4', 3), { from: 1, to: 2 }, 'multiRest')
  expect(sounding(rested)).toEqual([[0, 4]])
  expect(runs(rested)).toEqual([0, 2, 0])
})

it('takes in the rests and repeat signs a multi-bar rest covers', () => {
  const empty = written(Array.from({ length: 7 }, () => 'r/4').join(' | '), 7)
  const two = markBars(empty, { from: 3, to: 5 }, 'multiRest')
  expect(runs(markBars(two, { from: 1, to: 3 }, 'multiRest'))).toEqual([0, 3, 0, 0, 2, 0, 0])
  const sign = markBars(empty, at(2), 'barRepeat1')
  expect(runs(markBars(sign, { from: 1, to: 3 }, 'multiRest'))).toEqual([0, 3, 0, 0, 0, 0, 0])
})

it('rests over the empty bars after a single one, and never over music', () => {
  const song = written('C5/4 | C5/4 | r/4 | r/4 | C5/4', 5)
  expect(runs(markBars(song, at(1), 'multiRest'))).toEqual([0, 3, 0, 0, 0])
  expect(markBars(song, at(0), 'multiRest')).toBe(song)
  expect(canMarkBars(song, at(0), 'multiRest')).toBe(false)
  expect(canMarkBars(song, at(1), 'multiRest')).toBe(true)
})

it('replaces the repeat signs and rests a new repeat sign covers', () => {
  const song = written('C5/4 | D5/4 | C5/4 | D5/4 | r/4 | r/4', 6)
  const ones = markBars(song, { from: 2, to: 3 }, 'barRepeat1')
  const two = markBars(ones, at(2), 'barRepeat2')
  expect(runs(two)).toEqual([0, 0, '%2', 0, 0, 0])
  expect(runs(markBars(two, at(3), 'barRepeat1'))).toEqual([0, 0, 0, '%1', 0, 0])
  const rest = markBars(song, { from: 4, to: 5 }, 'multiRest')
  expect(runs(markBars(rest, at(4), 'barRepeat1'))).toEqual([0, 0, 0, 0, '%1', 0])
})

it('repeats only where enough bars of the same length stand before', () => {
  const song = written('C5/4 | D5/4 | C5/4 | D5/4', 4)
  expect(canMarkBars(song, at(0), 'barRepeat1')).toBe(false)
  expect(canMarkBars(song, at(1), 'barRepeat1')).toBe(true)
  expect(canMarkBars(song, at(1), 'barRepeat2')).toBe(false)
  expect(canMarkBars(song, at(3), 'barRepeat2')).toBe(false)
  expect(canMarkBars(song, at(2), 'barRepeat2')).toBe(true)
})

it('repeats the marked rests of a bar too', () => {
  const song = written('C5/2 r/2[ferm] | r/4', 2)
  const repeated = markBars(song, at(1), 'barRepeat1')
  expect(repeated.rests.map((rest) => rest.startTick / TICKS_PER_BEAT)).toEqual([2, 6])
})

it.each(['repeatEnd', 'double', 'repeatBoth'] as const)(
  'a repeat sign taken off with %s leaves no number of times for the next one',
  (key) => {
    const draft = readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C F'],
    })
    const last = { from: 1, to: 1 }
    const thrice = markBars(draft, last, 'repeatTimes')
    expect(barsOf(thrice)[1]?.bar).toMatchObject({ barline: 'repeat', times: 3 })
    const again = markBars(markBars(thrice, last, key), last, 'repeatEnd')
    expect(barsOf(again)[1]?.bar.barline).toBe('repeat')
    expect(barsOf(again)[1]?.bar.times).toBeUndefined()
  },
)

const TOGGLED = [
  ...BARLINE_CHOICES,
  ...ENDING_CHOICES,
  ...JUMP_CHOICES,
  ...JUMP_PLACE_CHOICES,
  ...REPEAT_BAR_CHOICES,
  'frameBreak',
  'uncounted',
  'rehearsalMark',
  'barFermata',
] as const

it.each(TOGGLED.filter((choice) => choice !== 'plain' && choice !== 'repeatTimes'))(
  'says that %s is there once it is set, and a second press takes it away',
  (choice) => {
    const bars = { from: 4, to: 4 }
    const plain = readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C C C C _ _ C C'],
      hands: {
        rh: 'C5/4 | C5/4 | C5/4 | C5/4 | r/4 | r/4 | C5/4 | C5/4',
        lh: 'C3/4 | C3/4 | C3/4 | C3/4 | r/4 | r/4 | C3/4 | C3/4',
      },
    })
    expect(hasBarMark(plain, bars, choice)).toBe(false)
    const marked = markBars(plain, bars, choice)
    expect(hasBarMark(marked, bars, choice)).toBe(true)
    expect(hasBarMark(markBars(marked, bars, choice), bars, choice)).toBe(false)
  },
)

it('shows a repeat barline as on in its command', () => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    hands: { rh: 'C5/4', lh: 'C3/4' },
  })
  const store = createEditorStore(draft, () => undefined)
  const checked = () =>
    commandState('score/repeat-end', store.getState(), { recording: false, lasso: false }).checked
  expect(checked()).toBe(false)
  store.dispatch({ type: 'barMarks', choice: 'repeatEnd' })
  expect(checked()).toBe(true)
})
