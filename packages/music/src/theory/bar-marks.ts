import type { TempoFlags } from './tempo-look'
import type { Key } from './key'
import type { TempoWord } from './tempo-words'
import type { Meter, MeterSymbol, Tick, TempoUnit } from './time'

export type Barline =
  | 'double'
  | 'final'
  | 'repeat'
  | 'dashed'
  | 'dotted'
  | 'heavy'
  | 'heavyDouble'
  | 'tick'
  | 'short'
  | 'invisible'

export const MID_BARLINES = [
  'double',
  'dashed',
  'dotted',
  'heavy',
  'heavyDouble',
  'final',
  'tick',
  'short',
] as const satisfies readonly Barline[]

export interface MidBarline {
  readonly at: Tick
  readonly barline: (typeof MID_BARLINES)[number]
}

const ENDINGS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const
export type Ending = (typeof ENDINGS)[number]

export const JUMPS = ['dc', 'dc-fine', 'dc-coda', 'ds', 'ds-fine', 'ds-coda'] as const
export type Jump = (typeof JUMPS)[number]

export type OpenTime = true | 'x'

export interface MeterChange {
  readonly meter: Meter
  readonly grouping?: readonly number[]
  readonly symbol?: MeterSymbol
  readonly hidden?: OpenTime
  readonly with?: readonly Meter[]
}

export function announcedMeters(
  changes: readonly (MeterChange | undefined)[],
): (readonly Meter[])[] {
  let announced: readonly Meter[] = []
  return changes.map((change) => {
    if (change?.with) announced = change.with.length > 0 ? [change.meter, ...change.with] : []
    else if (change && !announced.includes(change.meter)) announced = []
    return announced
  })
}

const alreadyAnnounced = (changes: readonly (MeterChange | undefined)[]): readonly boolean[] =>
  announcedMeters(changes).map(
    (announced, at) => announced.length > 0 && changes[at]?.with === undefined,
  )

export interface TempoChange extends TempoFlags {
  readonly tempo: number
  readonly to?: number
  readonly at?: Tick
  readonly unit?: TempoUnit
  readonly text?: string
  readonly word?: TempoWord
}

export const tempoChangeTick = (change: TempoChange): Tick => change.at ?? 0

export const REHEARSAL_COUNTS = ['letters', 'numbers', 'bars'] as const
export type RehearsalCount = (typeof REHEARSAL_COUNTS)[number]

export interface RehearsalMark {
  readonly count: RehearsalCount
  readonly from?: number
}

export type NoteSpacing = number | 'layout'

export interface BarMarks {
  readonly meterChange?: MeterChange
  readonly keyChange?: Key
  readonly tempoChanges?: readonly TempoChange[]
  readonly repeatStart?: true
  readonly barline?: Barline
  readonly midBarlines?: readonly MidBarline[]
  readonly times?: number
  readonly ending?: Ending
  readonly endingTo?: Ending
  readonly endingPasses?: readonly Ending[]
  readonly endingText?: string
  readonly segno?: true
  readonly rehearsalMark?: RehearsalMark
  readonly coda?: true
  readonly jump?: Jump
  readonly fine?: true
  readonly toCoda?: true
  readonly frameBreak?: true
  readonly uncounted?: true
  readonly numberFrom?: number
  readonly noteSpacing?: NoteSpacing
  readonly systemRoom?: number
  readonly barRepeat?: BarRepeat
  readonly multiRest?: number
  readonly counted?: 'first' | 'next'
  readonly barFermata?: true
}

const ALPHABET = 26
const REHEARSAL_LETTERS = /^([A-Z])\1*$/
const REHEARSAL_NUMBERS = { from: 1, to: 999 } as const

function rehearsalLetter(place: number): string {
  const letter = String.fromCharCode(65 + ((place - 1) % ALPHABET))
  return letter.repeat(Math.floor((place - 1) / ALPHABET) + 1)
}

export const rehearsalText = (count: RehearsalCount, place: number): string =>
  count === 'letters' ? rehearsalLetter(place) : String(place)

export function rehearsalPlaceOf(text: string): Required<RehearsalMark> | null {
  const written = text.trim().toUpperCase()
  if (REHEARSAL_LETTERS.test(written))
    return {
      count: 'letters',
      from: written.charCodeAt(0) - 64 + (written.length - 1) * ALPHABET,
    }
  const number = /^\d+$/.test(written) ? Number(written) : 0
  return number >= REHEARSAL_NUMBERS.from && number <= REHEARSAL_NUMBERS.to
    ? { count: 'numbers', from: number }
    : null
}

export function rehearsalPlaces(
  bars: readonly BarMarks[],
  pickup: boolean,
): ReadonlyMap<number, Required<RehearsalMark>> {
  const places = new Map<number, Required<RehearsalMark>>()
  const reached = { letters: 0, numbers: 0 }
  bars.forEach(({ rehearsalMark: mark }, index) => {
    if (!mark) return
    const { count } = mark
    if (count === 'bars') {
      places.set(index, { count, from: printedBarNumber(bars, index, pickup) })
      return
    }
    reached[count] = mark.from ?? reached[count] + 1
    places.set(index, { count, from: reached[count] })
  })
  return places
}

export const rehearsalTexts = (
  bars: readonly BarMarks[],
  pickup: boolean,
): ReadonlyMap<number, string> =>
  new Map(
    [...rehearsalPlaces(bars, pickup)].map(([index, { count, from }]) => [
      index,
      rehearsalText(count, from),
    ]),
  )

export function readRehearsals(
  written: ReadonlyMap<number, string>,
  bars: readonly BarMarks[],
  pickup: boolean,
): ReadonlyMap<number, RehearsalMark> {
  const reached = { letters: 0, numbers: 0, bars: 0 }
  return new Map(
    [...written].map(([index, text]): [number, RehearsalMark] => {
      const place = rehearsalPlaceOf(text)
      const count = place?.count ?? 'letters'
      const next = reached[count] + 1
      const from = place?.from ?? next
      if (from !== next && count === 'numbers' && from === printedBarNumber(bars, index, pickup))
        return [index, { count: 'bars' }]
      reached[count] = from
      return [index, from === next ? { count } : { count, from }]
    }),
  )
}

export function passageNumbers(bars: readonly BarMarks[]): ReadonlyMap<number, number> {
  const numbers = new Map<number, number>()
  bars.forEach(({ counted }, index) => {
    if (counted) numbers.set(index, counted === 'first' ? 1 : (numbers.get(index - 1) ?? 0) + 1)
  })
  return numbers
}

export const BAR_REPEATS = [1, 2, 4] as const
export type BarRepeat = (typeof BAR_REPEATS)[number]

export const MULTI_REST = { from: 2, to: 99 } as const
export const BAR_NUMBERS = { from: 1, to: 999 } as const
export const NOTE_SPACINGS = { from: 0, to: 100 } as const
export const SYSTEM_ROOMS = { from: -8, to: 24 } as const

const CHANGE_KEYS = [
  'meterChange',
  'keyChange',
  'tempoChanges',
] as const satisfies readonly (keyof BarMarks)[]

const MARK_KEYS = [
  'repeatStart',
  'barline',
  'midBarlines',
  'times',
  'ending',
  'endingTo',
  'endingPasses',
  'endingText',
  'segno',
  'rehearsalMark',
  'coda',
  'jump',
  'fine',
  'toCoda',
  'frameBreak',
  'uncounted',
  'numberFrom',
  'noteSpacing',
  'systemRoom',
  'barRepeat',
  'multiRest',
  'counted',
  'barFermata',
] as const satisfies readonly (keyof BarMarks)[]

export function barMarksOf(bar: BarMarks): BarMarks {
  const marks: { -readonly [K in keyof BarMarks]: BarMarks[K] } = {}
  const keep = <K extends keyof BarMarks>(key: K) => {
    if (bar[key] !== undefined) marks[key] = bar[key]
  }
  CHANGE_KEYS.forEach(keep)
  MARK_KEYS.forEach(keep)
  return marks
}

export function withoutBarMarks<B extends BarMarks>(bar: B): Omit<B, (typeof MARK_KEYS)[number]> {
  const plain = { ...bar }
  MARK_KEYS.forEach((key) => delete plain[key])
  return plain
}

const lastPass = (bar: BarMarks | undefined): number => bar?.endingTo ?? bar?.ending ?? 0

export const passesOf = (bar: BarMarks | undefined): readonly number[] =>
  bar?.endingPasses ??
  (bar?.ending === undefined
    ? []
    : Array.from({ length: lastPass(bar) - bar.ending + 1 }, (_, i) => (bar.ending ?? 0) + i))

const endingPlays = (bar: BarMarks, pass: number): boolean => passesOf(bar).includes(pass)

const ENDING_KEYS = ['ending', 'endingTo', 'endingPasses', 'endingText'] as const

export type EndingMarks = Pick<BarMarks, (typeof ENDING_KEYS)[number]>

export function endingMarksOf(bar: BarMarks | undefined): EndingMarks {
  if (bar?.ending === undefined) return {}
  const { ending, endingTo, endingPasses, endingText } = bar
  return {
    ending,
    ...(endingTo === undefined ? {} : { endingTo }),
    ...(endingPasses === undefined ? {} : { endingPasses }),
    ...(endingText === undefined ? {} : { endingText }),
  }
}

export function withEndingMarks<B extends BarMarks>(bar: B, ending: EndingMarks): B {
  const next = { ...bar }
  ENDING_KEYS.forEach((key) => delete next[key])
  return { ...next, ...ending }
}

export const sameEnding = (a: BarMarks | undefined, b: BarMarks | undefined): boolean =>
  passesOf(a).join() === passesOf(b).join() && a?.endingText === b?.endingText

export const endingToken = (bar: BarMarks): string =>
  bar.endingPasses
    ? bar.endingPasses.join(',')
    : bar.endingTo === undefined
      ? `${bar.ending ?? ''}`
      : `${bar.ending ?? ''}-${bar.endingTo}`

export const endingList = (bar: BarMarks): string => passesOf(bar).join(', ')

const numbersLabel = (bar: BarMarks): string =>
  bar.endingPasses
    ? bar.endingPasses.map((pass) => `${pass}.`).join(', ')
    : bar.endingTo === undefined
      ? `${bar.ending ?? ''}.`
      : `${bar.ending ?? ''}.–${bar.endingTo}.`

export const endingLabel = (bar: BarMarks): string => bar.endingText ?? numbersLabel(bar)

export const ENDING_TEXT_MOST = 40

export function endingTextOf(written: string): string | undefined {
  const text = written.trim().replace(/\s+/g, ' ').slice(0, ENDING_TEXT_MOST)
  return /[^\d\s.,–-]/.test(text) ? text : undefined
}

export function endingOfNumbers(text: string): EndingMarks | null {
  const numbers = text
    .replaceAll('.', '')
    .split(/[\s,]+/)
    .filter(Boolean)
    .flatMap((part) => {
      const [from, to] = part.split(/[-–]/).map(Number)
      if (from === undefined || !Number.isInteger(from)) return [Number.NaN]
      if (to === undefined) return [from]
      return Number.isInteger(to) && to >= from
        ? Array.from({ length: to - from + 1 }, (_, i) => from + i)
        : [Number.NaN]
    })
    .sort((a, b) => a - b)
  const first = ENDINGS.find((each) => each === numbers[0])
  const last = ENDINGS.find((each) => each === numbers.at(-1))
  const passes = numbers.flatMap((each) => ENDINGS.filter((ending) => ending === each))
  const distinct = passes.every((each, i) => i === 0 || each > (passes[i - 1] ?? 0))
  if (first === undefined || last === undefined || passes.length !== numbers.length || !distinct)
    return null
  if (last === first) return { ending: first }
  const runs = passes.length === last - first + 1
  return runs
    ? { ending: first, endingTo: last }
    : { ending: first, endingTo: last, endingPasses: passes }
}

function lastEnding(bars: readonly BarMarks[], index: number): number {
  let from = index
  while (from > 0 && bars[from - 1]?.ending !== undefined) from -= 1
  let last = 0
  for (let at = from; at < bars.length && (at === from || bars[at]?.ending !== undefined); at += 1)
    last = Math.max(last, lastPass(bars[at]))
  return last
}

export function writtenOutCloses(bars: readonly BarMarks[], order: readonly number[]): boolean {
  const closing = bars.at(-1)?.barline
  const stopsAt = bars[order.at(-1) ?? -1]
  return (
    closing === 'final' ||
    closing === 'repeat' ||
    (stopsAt?.fine === true && bars.some((bar) => bar.jump?.endsWith('fine')))
  )
}

function repeatFrom(bars: readonly BarMarks[], at: number): number {
  const starts = (bar: BarMarks, i: number): boolean => {
    const before = bars[i - 1]
    return (
      i === 0 ||
      bar.repeatStart === true ||
      before?.barline === 'repeat' ||
      (before?.ending !== undefined && bar.ending === undefined)
    )
  }
  return bars.slice(0, at + 1).findLastIndex(starts)
}

function afterRepeat(bars: readonly BarMarks[], at: number): number {
  let after = at + 1
  if (bars[at]?.ending !== undefined) while (bars[after]?.ending !== undefined) after += 1
  return after
}

export function playOrder(bars: readonly BarMarks[], again = false): number[] {
  const order: number[] = []
  let start = 0
  let pass = 1
  let jumped: Jump | null = null
  let i = 0
  while (i < bars.length) {
    const bar = bars[i] ?? {}
    const came = order.at(-1)
    if (
      bar.ending === undefined &&
      came === i - 1 &&
      bars[came]?.ending !== undefined &&
      (!jumped || again)
    ) {
      pass = 1
      start = i
    }
    if (bar.repeatStart && pass === 1) start = i
    if (bar.ending !== undefined) {
      const taken = jumped && !again ? lastEnding(bars, i) : pass
      if (!endingPlays(bar, taken)) {
        i += 1
        continue
      }
    }
    order.push(i)
    if (jumped?.endsWith('fine') && bar.fine) break
    if (jumped?.endsWith('coda') && bar.toCoda) {
      const coda = bars.findIndex((each, index) => index > i && each.coda)
      if (coda >= 0) {
        i = coda
        continue
      }
    }
    if (bar.barline === 'repeat' && (!jumped || again)) {
      const times = bar.times ?? Math.max(2, bar.ending === undefined ? 0 : lastEnding(bars, i))
      if (pass < times) {
        pass += 1
        i = start
        continue
      }
      pass = 1
      start = afterRepeat(bars, i)
    }
    if (bar.jump && !jumped) {
      jumped = bar.jump
      pass = 1
      i = bar.jump.startsWith('ds')
        ? Math.max(
            0,
            bars.findIndex((each) => each.segno),
          )
        : 0
      start = repeatFrom(bars, i)
      continue
    }
    i += 1
  }
  return order
}

export function printedBarNumber(
  bars: readonly BarMarks[],
  index: number,
  pickup: boolean,
): number {
  for (let at = index; at >= 0; at -= 1) {
    const changed = bars[at]?.numberFrom
    if (changed !== undefined) {
      let number = changed
      for (let next = at + 1; next <= index; next += 1) if (!bars[next]?.uncounted) number += 1
      return number
    }
  }
  let number = 0
  for (let at = 0; at <= index; at += 1)
    if (!bars[at]?.uncounted && !(pickup && at === 0)) number += 1
  return Math.max(number, 1)
}

export const numberFromPickup = (
  bars: readonly BarMarks[],
  index: number,
  pickup: boolean,
): number =>
  pickup && index === 0 && bars[0]?.numberFrom === undefined
    ? 0
    : printedBarNumber(bars, index, pickup)

export const shownBarNumber = (
  bars: readonly BarMarks[],
  index: number,
  pickup: boolean,
): number | null => (pickup && index === 0 ? null : printedBarNumber(bars, index, pickup))

export interface BarForce {
  readonly key: Key
  readonly meter: Meter
  readonly grouping?: readonly number[]
  readonly timeAnnounced?: true
}

export function forcesIn(
  { key, meter, grouping }: Pick<BarForce, 'key' | 'meter' | 'grouping'>,
  bars: readonly Pick<BarMarks, 'keyChange' | 'meterChange'>[],
): BarForce[] {
  let now: BarForce = { key, meter, ...(grouping ? { grouping } : {}) }
  const announced = alreadyAnnounced(bars.map(({ meterChange }) => meterChange))
  return bars.map(({ meterChange, keyChange }, at) => {
    if (meterChange)
      now = {
        key: now.key,
        meter: meterChange.meter,
        ...(meterChange.grouping ? { grouping: meterChange.grouping } : {}),
      }
    if (keyChange) now = { ...now, key: keyChange }
    return announced[at] ? { ...now, timeAnnounced: true } : now
  })
}
