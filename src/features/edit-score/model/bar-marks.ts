import type { PlacedNote } from '@piano/music/arrangement'
import {
  endingMarksOf,
  endingOfNumbers,
  sameEnding,
  withEndingMarks,
  BAR_NUMBERS,
  MULTI_REST,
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
import {
  barsOf,
  byTime,
  everyNote,
  withEveryStaff,
  type Draft,
  type DraftBar,
} from '@/entities/piece'
import { clearedIn, withBar } from './notes'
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

function withBarline(bar: DraftBar, barline: Barline | undefined): DraftBar {
  const drawn = withMark(bar, 'barline', barline)
  return barline === 'repeat' ? drawn : withMark(drawn, 'times', undefined)
}

const withoutBarline = (bar: DraftBar) =>
  withMark(withBarline(bar, undefined), 'repeatStart', undefined)

const endsRepeat = (bar: DraftBar | undefined) => bar?.barline === 'repeat'

export function hasBarMark(draft: Draft, { from, to }: BarRange, choice: BarMarkChoice): boolean {
  const bars = barsOf(draft)
  const first = bars[from]?.bar
  const last = bars[to]?.bar
  const next = bars[to + 1]
  const length = repeatedBars(choice)
  if (length !== undefined) return first?.barRepeat === length
  const barline = BARLINE_OF[choice]
  if (barline) return last?.barline === barline
  const ending = ENDING_OF[choice]
  if (ending) return everyBar(draft, { from, to }, (bar) => sameEnding(bar, ending))
  if (isOne(AT_START, choice)) return first?.[choice] === true
  if (isOne(AT_END, choice)) return last?.[choice] === true
  if (isOne<Jump>(JUMPS, choice)) return last?.jump === choice
  switch (choice) {
    case 'repeatBoth':
      return endsRepeat(last) && (!next || next.bar.repeatStart === true)
    case 'repeatTimes':
      return endsRepeat(last) && last?.times !== undefined
    case 'plain':
      return everyBar(draft, { from, to }, (bar) => !bar.barline && !bar.repeatStart)
    case 'multiRest':
      return first?.multiRest !== undefined || restOver(draft, from) >= 0
    case 'counted':
    case 'rehearsalMark':
      return first?.[choice] !== undefined
  }
  return false
}

export function markBars(
  draft: Draft,
  { from, to }: BarRange,
  choice: BarMarkChoice,
  turnsOn = !hasBarMark(draft, { from, to }, choice),
): Draft {
  const length = repeatedBars(choice)
  if (length !== undefined) return barRepeat(draft, { from, to }, length, turnsOn)
  if (choice === 'multiRest') return multiRest(draft, { from, to })
  if (choice === 'counted') return countedBars(draft, { from, to }, turnsOn)
  const barline = BARLINE_OF[choice]
  const ending = ENDING_OF[choice]
  if (choice === 'movement') return editMovements(draft, { kind: 'split', bar: from })
  if (choice === 'frameBreak') {
    const marked = withBar(draft, from, (bar) => withMark(bar, choice, turnsOn || undefined))
    return marked.sections === draft.sections || !turnsOn ? marked : withSystemBreak(marked, from)
  }
  if (choice === 'repeatBoth') {
    const next = barsOf(draft)[to + 1]
    const ended = withBar(draft, to, (bar) => withBarline(bar, turnsOn ? 'repeat' : undefined))
    return next
      ? withBar(ended, to + 1, (bar) => withMark(bar, 'repeatStart', turnsOn || undefined))
      : ended
  }
  if (choice === 'repeatTimes')
    return withBar(draft, to, (bar) => {
      const times = bar.barline === 'repeat' ? (bar.times ?? 2) + 1 : 3
      return withMark({ ...bar, barline: 'repeat' }, 'times', times > 9 ? undefined : times)
    })
  if (choice === 'rehearsalMark')
    return withBar(draft, from, (bar) =>
      withMark(bar, choice, turnsOn ? { count: 'letters' } : undefined),
    )
  if (isOne(AT_START, choice))
    return withBar(draft, from, (bar) => withMark(bar, choice, turnsOn || undefined))
  if (isOne(AT_END, choice))
    return withBar(draft, to, (bar) => withMark(bar, choice, turnsOn || undefined))
  if (isOne<Jump>(JUMPS, choice))
    return withBar(draft, to, (bar) => withMark(bar, 'jump', turnsOn ? choice : undefined))
  if (barline) return withBar(draft, to, (bar) => withBarline(bar, turnsOn ? barline : undefined))
  if (ending) return setEnding(draft, { from, to }, turnsOn ? ending : {})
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
    withBar(each, index, (bar) => withBarline(bar, 'repeat'))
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

export function withoutRuns(draft: Draft, { from, to }: BarRange): Draft {
  const bars = barsOf(draft)
  return bars.reduce((cleared, { bar, index }) => {
    const length = bar.multiRest ?? bar.barRepeat ?? 1
    const end = index + length
    if (index > to || end <= from) return cleared
    if (bar.multiRest === undefined)
      return withBar(cleared, index, (each) => withMark(each, 'barRepeat', undefined))
    const before = withBar(cleared, index, (each) =>
      withMark(each, 'multiRest', restCount(from - index)),
    )
    return bars[to + 1] && end > to + 1
      ? withBar(before, to + 1, (each) => withMark(each, 'multiRest', restCount(end - to - 1)))
      : before
  }, draft)
}

function silenced(draft: Draft, { from, to }: BarRange): Draft {
  const bars = barsOf(draft)
  const first = bars[from]
  const last = bars[to]
  if (!first || !last) return draft
  const span = { from: first.start, to: last.start + last.bar.ticks }
  const silent = withEveryStaff(draft, (notes) => clearedIn(notes, span, true))
  const rests = silent.rests.filter(
    ({ startTick }) => startTick < span.from || startTick >= span.to,
  )
  return { ...silent, rests }
}

const emptied = (draft: Draft, range: BarRange): Draft =>
  inBars(silenced(draft, range), range, (bar) => ({ ...bar, chords: [] }))

export function withNotesOfBar(draft: Draft, from: number, to: number): Draft {
  const bars = barsOf(draft)
  const source = bars[from]
  const target = bars[to]
  if (!source || !target || source.bar.ticks !== target.bar.ticks) return draft
  const by = target.start - source.start
  const end = target.start + target.bar.ticks
  const inSource = ({ startTick }: { readonly startTick: number }) =>
    startTick >= source.start && startTick < source.start + source.bar.ticks
  const moved = <At extends { readonly startTick: number; readonly durationTicks: number }>(
    each: At,
  ): At => ({
    ...each,
    startTick: each.startTick + by,
    durationTicks: Math.min(each.durationTicks, end - each.startTick - by),
  })
  const silent = silenced(draft, { from: to, to })
  const copied = withEveryStaff(silent, (notes) =>
    [
      ...notes,
      ...notes.filter(inSource).map(({ lyrics: _lyrics, ...note }) => moved<PlacedNote>(note)),
    ].sort(byTime),
  )
  const rests = [...silent.rests, ...silent.rests.filter(inSource).map(moved)]
  return { ...copied, rests }
}

const copiedBar = (draft: Draft, from: number, to: number): Draft =>
  withBar(withNotesOfBar(draft, from, to), to, (bar) => ({
    ...bar,
    chords: barsOf(draft)[from]?.bar.chords ?? bar.chords,
  }))

const REPEATED = { barRepeat1: 1, barRepeat2: 2, barRepeat4: 4 } as const satisfies Partial<
  Record<BarMarkChoice, BarRepeat>
>

const repeatedBars = (choice: BarMarkChoice): BarRepeat | undefined =>
  isOne(['barRepeat1', 'barRepeat2', 'barRepeat4'], choice) ? REPEATED[choice] : undefined

function repeatsBefore(draft: Draft, at: number, length: BarRepeat): boolean {
  const bars = barsOf(draft)
  return Array.from({ length }, (_, part) => at + part).every((index) => {
    const source = bars[index - length]
    return source !== undefined && source.bar.ticks === bars[index]?.bar.ticks
  })
}

export function canMarkBars(draft: Draft, range: BarRange, choice: BarMarkChoice): boolean {
  if (choice === 'multiRest') return canRest(draft, range)
  const length = repeatedBars(choice)
  return (
    length === undefined ||
    barsOf(draft)[range.from]?.bar.barRepeat === length ||
    repeatsBefore(draft, range.from, length)
  )
}

function barRepeat(
  draft: Draft,
  { from, to }: BarRange,
  length: BarRepeat,
  turnsOn: boolean,
): Draft {
  if (turnsOn && barsOf(draft)[from]?.bar.barRepeat === length) return draft
  if (!turnsOn) {
    let plain = draft
    for (let index = from; index <= to; index += 1)
      plain = withBar(plain, index, (bar) => withMark(bar, 'barRepeat', undefined))
    return plain
  }
  let repeated = draft
  for (let index = from; index <= to; index += length) {
    if (!repeatsBefore(draft, index, length)) continue
    repeated = withoutRuns(repeated, { from: index, to: index + length - 1 })
    for (let part = 0; part < length; part += 1)
      repeated = copiedBar(repeated, index - length + part, index + part)
    repeated = withBar(repeated, index, (bar) => withMark(bar, 'barRepeat', length))
  }
  return repeated
}

function countedBars(draft: Draft, { from, to }: BarRange, turnsOn: boolean): Draft {
  let counted = draft
  for (let index = from; index <= to; index += 1)
    counted = withBar(counted, index, (bar) =>
      withMark(bar, 'counted', turnsOn ? (index === from ? 'first' : 'next') : undefined),
    )
  return counted
}

const restCount = (count: number) => (count > 1 ? count : undefined)

const restOver = (draft: Draft, at: number): number =>
  barsOf(draft).findLastIndex(
    (placed, index) =>
      index < at && placed.bar.multiRest !== undefined && index + placed.bar.multiRest > at,
  )

function splitRest(draft: Draft, at: number): Draft | null {
  const start = restOver(draft, at)
  const count = barsOf(draft)[start]?.bar.multiRest
  if (start < 0 || count === undefined) return null
  const before = withBar(draft, start, (bar) => withMark(bar, 'multiRest', restCount(at - start)))
  return withBar(before, at, (bar) => withMark(bar, 'multiRest', restCount(start + count - at)))
}

function restRange(draft: Draft, { from, to }: BarRange): BarRange | null {
  const most = from + MULTI_REST.to - 1
  if (to > from) return { from, to: Math.min(to, most) }
  const bars = barsOf(draft)
  const notes = everyNote(draft)
  const sounds = ({ start, bar }: (typeof bars)[number]) =>
    bar.chords.length > 0 ||
    notes.some((n) => n.startTick < start + bar.ticks && n.startTick + n.durationTicks > start)
  const music = bars.findIndex((placed) => placed.index > from && sounds(placed))
  const last = Math.min(most, (music < 0 ? bars.length : music) - 1)
  return last > from ? { from, to: last } : null
}

const canRest = (draft: Draft, range: BarRange): boolean =>
  barsOf(draft)[range.from]?.bar.multiRest !== undefined ||
  splitRest(draft, range.from) !== null ||
  restRange(draft, range) !== null

function multiRest(draft: Draft, { from, to }: BarRange): Draft {
  const split = splitRest(draft, from)
  if (split) return split
  if (barsOf(draft)[from]?.bar.multiRest !== undefined)
    return withBar(draft, from, (bar) => withMark(bar, 'multiRest', undefined))
  const range = restRange(draft, { from, to })
  if (!range) return draft
  return withBar(emptied(withoutRuns(draft, range), range), from, (bar) =>
    withMark(bar, 'multiRest', range.to - from + 1),
  )
}
