import type { PlacedNote } from '@piano/music/arrangement'
import {
  endingMarksOf,
  endingOfNumbers,
  sameEnding,
  withEndingMarks,
  BAR_NUMBERS,
  SYSTEM_ROOMS,
  type NoteSpacing,
  JUMPS,
  numberFromPickup,
  type BarMarks,
  type Barline,
  type EndingMarks,
  type Jump,
  type BarRepeat,
  type RehearsalMark,
} from '@piano/music'
import { draftPickup, withSystemBreak, type BarRange } from './bars'
import { barsOf, byTime, withEveryStaff, type Draft, type DraftBar } from '@/entities/piece'
import { withBar } from './notes'
import { editMovements } from './movements'

export const BARLINE_CHOICES = [
  'repeatStart',
  'repeatEnd',
  'repeatBoth',
  'repeatTimes',
  'double',
  'final',
  'heavy',
  'heavyDouble',
  'dashed',
  'dotted',
  'tick',
  'short',
  'invisible',
  'plain',
] as const
export const ENDING_CHOICES = ['ending1', 'ending2', 'ending3', 'ending4'] as const
export const JUMP_CHOICES = [...JUMPS, 'toCoda'] as const
export const JUMP_PLACE_CHOICES = ['segno', 'coda', 'fine'] as const
export const REPEAT_BAR_CHOICES = [
  'barRepeat1',
  'barRepeat2',
  'barRepeat4',
  'multiRest',
  'counted',
] as const
export type BarMarkChoice =
  | (
      | typeof BARLINE_CHOICES
      | typeof ENDING_CHOICES
      | typeof JUMP_CHOICES
      | typeof JUMP_PLACE_CHOICES
      | typeof REPEAT_BAR_CHOICES
    )[number]
  | 'frameBreak'
  | 'movement'
  | 'uncounted'
  | 'rehearsalMark'
  | 'barFermata'

const BARLINE_OF: Partial<Record<BarMarkChoice, Barline>> = {
  repeatEnd: 'repeat',
  double: 'double',
  final: 'final',
  heavy: 'heavy',
  heavyDouble: 'heavyDouble',
  dashed: 'dashed',
  dotted: 'dotted',
  tick: 'tick',
  short: 'short',
  invisible: 'invisible',
}
const ENDING_OF: Partial<Record<BarMarkChoice, EndingMarks>> = {
  ending1: { ending: 1 },
  ending2: { ending: 2 },
  ending3: { ending: 3 },
  ending4: { ending: 4 },
}
const AT_START = ['repeatStart', 'segno', 'coda', 'frameBreak', 'uncounted'] as const
const AT_END = ['fine', 'toCoda', 'barFermata'] as const

const isOne = <T extends string>(all: readonly T[], value: string): value is T =>
  all.some((each) => each === value)

function withMark<K extends keyof BarMarks>(bar: DraftBar, key: K, value: BarMarks[K]): DraftBar {
  const next: { -readonly [P in keyof DraftBar]: DraftBar[P] } = { ...bar }
  const marks: { -readonly [P in keyof BarMarks]: BarMarks[P] } = next
  delete marks[key]
  if (value !== undefined) marks[key] = value
  return next
}

export const barNumber = (draft: Draft, index: number): number =>
  numberFromPickup(
    barsOf(draft).map((placed) => placed.bar),
    index,
    draftPickup(draft),
  )

export const numberChanged = (draft: Draft, index: number): boolean =>
  barsOf(draft)[index]?.bar.numberFrom !== undefined

export function numberBar(draft: Draft, index: number, number: number): Draft {
  const wanted = Math.max(BAR_NUMBERS.from, Math.min(BAR_NUMBERS.to, Math.round(number)))
  const plain = withBar(draft, index, (bar) => withMark(bar, 'numberFrom', undefined))
  return wanted === barNumber(plain, index)
    ? plain
    : withBar(plain, index, (bar) => withMark(bar, 'numberFrom', wanted))
}

export const spaceNotes = (draft: Draft, index: number, spacing: NoteSpacing | undefined): Draft =>
  withBar(draft, index, (bar) => withMark(bar, 'noteSpacing', spacing))

export function moveSystem(draft: Draft, index: number, room: number): Draft {
  const wanted = Math.max(SYSTEM_ROOMS.from, Math.min(SYSTEM_ROOMS.to, room))
  if (wanted === (barsOf(draft)[index]?.bar.systemRoom ?? 0)) return draft
  return withBar(draft, index, (bar) => withMark(bar, 'systemRoom', wanted || undefined))
}

export const rehearsalAt = (draft: Draft, index: number): RehearsalMark | undefined =>
  barsOf(draft)[index]?.bar.rehearsalMark

export const setRehearsal = (draft: Draft, index: number, mark: RehearsalMark): Draft =>
  rehearsalAt(draft, index)
    ? withBar(draft, index, (bar) => withMark(bar, 'rehearsalMark', mark))
    : draft

const withoutBarline = (bar: DraftBar) =>
  withMark(
    withMark(withMark(bar, 'barline', undefined), 'times', undefined),
    'repeatStart',
    undefined,
  )

const switched = <K extends keyof BarMarks>(
  bar: DraftBar,
  key: K,
  value: BarMarks[K],
  turnsOn = bar[key] !== value,
) => withMark(bar, key, turnsOn ? value : undefined)

export function markBars(
  draft: Draft,
  { from, to }: BarRange,
  choice: BarMarkChoice,
  turnsOn?: boolean,
): Draft {
  if (choice === 'barRepeat1' || choice === 'barRepeat2' || choice === 'barRepeat4')
    return barRepeat(
      draft,
      { from, to },
      choice === 'barRepeat1' ? 1 : choice === 'barRepeat2' ? 2 : 4,
      turnsOn,
    )
  if (choice === 'multiRest') return multiRest(draft, { from, to })
  if (choice === 'counted') return countedBars(draft, { from, to }, turnsOn)
  const barline = BARLINE_OF[choice]
  const ending = ENDING_OF[choice]
  if (choice === 'movement') return editMovements(draft, { kind: 'split', bar: from })
  if (choice === 'frameBreak') {
    const marked = withBar(draft, from, (bar) => switched(bar, choice, true, turnsOn))
    return marked.sections === draft.sections || !barMarkOn(marked, from, 'frameBreak')
      ? marked
      : withSystemBreak(marked, from)
  }
  if (choice === 'repeatBoth') {
    const next = barsOf(draft)[to + 1]
    const on =
      barsOf(draft)[to]?.bar.barline === 'repeat' &&
      (next === undefined || next.bar.repeatStart === true)
    const ended = withBar(draft, to, (bar) => withMark(bar, 'barline', on ? undefined : 'repeat'))
    return next
      ? withBar(ended, to + 1, (bar) => withMark(bar, 'repeatStart', on ? undefined : true))
      : ended
  }
  if (choice === 'repeatTimes')
    return withBar(draft, to, (bar) => {
      const times = bar.barline === 'repeat' ? (bar.times ?? 2) + 1 : 3
      return withMark({ ...bar, barline: 'repeat' }, 'times', times > 9 ? undefined : times)
    })
  if (choice === 'rehearsalMark')
    return withBar(draft, from, (bar) =>
      switched(bar, choice, { count: 'letters' }, turnsOn ?? bar.rehearsalMark === undefined),
    )
  if (isOne(AT_START, choice))
    return withBar(draft, from, (bar) => switched(bar, choice, true, turnsOn))
  if (isOne(AT_END, choice))
    return withBar(draft, to, (bar) => switched(bar, choice, true, turnsOn))
  if (isOne<Jump>(JUMPS, choice))
    return withBar(draft, to, (bar) => switched(bar, 'jump', choice, turnsOn))
  if (barline) return withBar(draft, to, (bar) => switched(bar, 'barline', barline, turnsOn))
  if (ending) {
    const on = turnsOn ?? !everyBar(draft, { from, to }, (bar) => sameEnding(bar, ending))
    return setEnding(draft, { from, to }, on ? ending : {})
  }
  return inBars(draft, { from, to }, withoutBarline)
}

const everyBar = (draft: Draft, { from, to }: BarRange, holds: (bar: DraftBar) => boolean) =>
  barsOf(draft)
    .slice(from, to + 1)
    .every(({ bar }) => holds(bar))

function inBars(draft: Draft, { from, to }: BarRange, change: (bar: DraftBar) => DraftBar): Draft {
  let changed = draft
  for (let index = from; index <= to; index += 1) changed = withBar(changed, index, change)
  return changed
}

export const endingAt = (draft: Draft, bar: number): EndingMarks =>
  endingMarksOf(barsOf(draft)[bar]?.bar)

export function endingBars(draft: Draft, bar: number): BarRange {
  const bars = barsOf(draft)
  const own = bars[bar]?.bar
  let from = bar
  while (from > 0 && sameEnding(bars[from - 1]?.bar, own)) from -= 1
  let to = bar
  while (to + 1 < bars.length && sameEnding(bars[to + 1]?.bar, own)) to += 1
  return { from, to }
}

export function setEnding(draft: Draft, { from, to }: BarRange, ending: EndingMarks): Draft {
  const marked = inBars(draft, { from, to }, (bar) => withEndingMarks(bar, ending))
  const numbered = everyBar(draft, { from, to }, (bar) =>
    sameEnding({ ...bar, endingText: ending.endingText }, ending),
  )
  if (ending.ending === undefined || numbered) return marked
  const repeated = (each: Draft, index: number) =>
    withBar(each, index, (bar) => withMark(bar, 'barline', 'repeat'))
  const bars = barsOf(marked)
  const goesOn = ending.ending === 1 || bars[to + 1]?.bar.ending !== undefined
  const closed = bars[from - 1]?.bar.ending === undefined ? marked : repeated(marked, from - 1)
  return goesOn ? repeated(closed, to) : closed
}

export function addEndings(draft: Draft, { from, to }: BarRange): Draft {
  const before = endingAt(draft, from - 1)
  const next = endingOfNumbers(`${(before.endingTo ?? before.ending ?? 0) + 1}`)
  if (next === null) return draft
  const first = setEnding(draft, { from, to }, next)
  const after = barsOf(draft)[to + 1]
  return next.ending !== 1 || !after || after.bar.ending !== undefined
    ? first
    : setEnding(first, { from: to + 1, to: to + 1 }, { ending: 2 })
}

export function stretchedEnding(draft: Draft, bar: number, to: number): Draft | null {
  const bars = barsOf(draft)
  const own = bars[bar]?.bar
  if (own?.ending === undefined) return null
  const { from: first, to: last } = endingBars(draft, bar)
  let until = Math.max(first, to)
  for (let index = last + 1; index <= until; index += 1)
    if (bars[index] === undefined || bars[index]?.bar.ending !== undefined) until = index - 1
  if (until === last) return null
  let marked = draft
  for (let index = first + 1; index <= Math.max(last, until); index += 1)
    marked = withBar(marked, index, (each) =>
      withEndingMarks(each, index <= until ? endingMarksOf(own) : {}),
    )
  return marked
}

function barMarkOn(draft: Draft, index: number, key: keyof BarMarks): boolean {
  return barsOf(draft)[index]?.bar[key] !== undefined
}

const movedNote = (n: PlacedNote, by: number, end: number): PlacedNote => ({
  ...n,
  startTick: n.startTick + by,
  durationTicks: Math.min(n.durationTicks, end - n.startTick - by),
})

function copiedBar(draft: Draft, from: number, to: number): Draft {
  const bars = barsOf(draft)
  const source = bars[from]
  const target = bars[to]
  if (!source || !target || source.bar.ticks !== target.bar.ticks) return draft
  const by = target.start - source.start
  const end = target.start + target.bar.ticks
  const inBar = (n: PlacedNote, { start, bar }: typeof source) =>
    n.startTick >= start && n.startTick < start + bar.ticks
  const copied = withEveryStaff(draft, (notes) =>
    [
      ...notes
        .filter((n) => !inBar(n, target))
        .map((n) =>
          n.startTick < target.start && n.startTick + n.durationTicks > target.start
            ? { ...n, durationTicks: target.start - n.startTick }
            : n,
        ),
      ...notes
        .filter((n) => inBar(n, source))
        .map(({ lyrics: _lyrics, ...n }) => movedNote(n, by, end)),
    ].sort(byTime),
  )
  return withBar(copied, to, (bar) => ({ ...bar, chords: source.bar.chords }))
}

function barRepeat(
  draft: Draft,
  { from, to }: BarRange,
  length: BarRepeat,
  turnsOn?: boolean,
): Draft {
  const bars = barsOf(draft)
  if (bars[from]?.bar.barRepeat === length) {
    if (turnsOn) return draft
    let plain = draft
    for (let index = from; index <= to; index += 1)
      plain = withBar(plain, index, (bar) => withMark(bar, 'barRepeat', undefined))
    return plain
  }
  let repeated = draft
  for (let index = from; index <= to; index += length) {
    if (index - length < 0 || index + length - 1 >= bars.length) continue
    for (let part = 0; part < length; part += 1)
      repeated = copiedBar(repeated, index - length + part, index + part)
    repeated = withBar(repeated, index, (bar) => withMark(bar, 'barRepeat', length))
  }
  return repeated
}

function countedBars(draft: Draft, { from, to }: BarRange, turnsOn?: boolean): Draft {
  const on = turnsOn ?? !barMarkOn(draft, from, 'counted')
  let counted = draft
  for (let index = from; index <= to; index += 1)
    counted = withBar(counted, index, (bar) =>
      withMark(bar, 'counted', on ? (index === from ? 'first' : 'next') : undefined),
    )
  return counted
}

const restCount = (count: number) => (count > 1 ? count : undefined)

function splitRest(draft: Draft, at: number): Draft | null {
  const bars = barsOf(draft)
  const start = bars.findLastIndex(
    (placed, index) =>
      index < at && placed.bar.multiRest !== undefined && index + placed.bar.multiRest > at,
  )
  const count = bars[start]?.bar.multiRest
  if (start < 0 || count === undefined) return null
  const before = withBar(draft, start, (bar) => withMark(bar, 'multiRest', restCount(at - start)))
  return withBar(before, at, (bar) => withMark(bar, 'multiRest', restCount(start + count - at)))
}

function multiRest(draft: Draft, { from, to }: BarRange): Draft {
  const split = splitRest(draft, from)
  if (split) return split
  const bars = barsOf(draft)
  if (bars[from]?.bar.multiRest !== undefined)
    return withBar(draft, from, (bar) => withMark(bar, 'multiRest', undefined))
  const last = Math.max(to, from + 1)
  const first = bars[from]
  const after = bars[last]
  if (!first || !after) return draft
  const end = after.start + after.bar.ticks
  const emptied = withEveryStaff(draft, (notes) =>
    notes.filter((n) => n.startTick < first.start || n.startTick >= end),
  )
  let rested = emptied
  for (let index = from; index <= last; index += 1)
    rested = withBar(rested, index, (bar) => ({ ...bar, chords: [] }))
  return withBar(rested, from, (bar) => withMark(bar, 'multiRest', last - from + 1))
}
