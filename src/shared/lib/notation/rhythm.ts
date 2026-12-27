import {
  barTicks as ticksPerBar,
  isCompound,
  meterBeats,
  TICKS_PER_BEAT,
  type Meter,
  type NoteMarks,
  type Tick,
} from '@/shared/lib/music'
import type { Duration, Syncopations, Tuplet } from './types'
import {
  NOTE_VALUES,
  ratioWindow,
  finestValue,
  isPowerOfTwo,
  ticksOf,
  tupletOf,
  valuesOf,
} from './values'

export interface Span {
  readonly start: Tick
  readonly end: Tick
}

interface TupletSpan extends Span {
  readonly tuplet: Tuplet
}

export interface MarkedSpan extends Span {
  readonly notes?: readonly { readonly marks?: NoteMarks; readonly tiedFrom?: boolean }[]
}

export interface VoiceGrid {
  place(tick: Tick): Tick
  tupletAt(tick: Tick): TupletSpan | null
  nextTuplet(tick: Tick): Tick | null
}

const BEAT = TICKS_PER_BEAT
const WINDOWS = [BEAT / 4, BEAT / 2, BEAT, 2 * BEAT, 4 * BEAT]
const COUNTS = { simple: [3, 5, 6, 7, 9], compound: [2, 4, 5, 7, 8, 9] } as const

const isPlainValue = (ticks: number, meter: Meter) =>
  NOTE_VALUES.some((value) => ticksOf({ value, dots: 0 }, meter) === ticks)

interface Fit {
  readonly tuplet: Tuplet
  readonly grid: Tick
  readonly whole: boolean
}

function fitOf(
  window: Span,
  inner: readonly Tick[],
  pieces: readonly Tick[],
  meter: Meter,
): Fit | null {
  const length = window.end - window.start
  const fits: Fit[] = []
  for (const num of COUNTS[isCompound(meter) ? 'compound' : 'simple']) {
    const tuplet = tupletOf(num, meter)
    if (!tuplet || !isPlainValue(length / tuplet.numbase, meter)) continue
    const unit = length / num
    for (let grid = unit; grid >= unit / 2 ** 6; grid /= 2) {
      if (!Number.isInteger(grid) || (grid * num) / tuplet.numbase < finestValue(meter)) break
      if (inner.every((at) => (at - window.start) % grid === 0)) {
        fits.push({ tuplet, grid, whole: pieces.every((piece) => piece === unit) })
        break
      }
    }
  }
  return (
    fits.sort(
      (a, b) => b.grid - a.grid || Number(b.whole) - Number(a.whole) || a.tuplet.num - b.tuplet.num,
    )[0] ?? null
  )
}

const rank = (length: Tick) =>
  length >= BEAT ? Math.log2(length / BEAT) : 3 + Math.log2(BEAT / length)

function inside(window: Span, boundaries: readonly Tick[]) {
  const inner = boundaries.filter((each) => each > window.start && each < window.end)
  const marks = [window.start, ...inner, window.end]
  return { inner, pieces: marks.slice(1).map((mark, i) => mark - (marks[i] ?? 0)) }
}

function evenBeats(spans: readonly Span[], meter: Meter, barTicks: Tick): TupletSpan[] {
  if (!isCompound(meter)) return []
  const boundaries = spans.flatMap(({ start, end }) => [start, end])
  const found: TupletSpan[] = []
  for (let start = 0; start + BEAT <= barTicks; start += BEAT) {
    const window = { start, end: start + BEAT }
    const { inner, pieces } = inside(
      window,
      [...new Set(boundaries)].sort((a, b) => a - b),
    )
    const num = pieces.length
    const tuplet = tupletOf(num, meter)
    const struck = [start, ...inner].every((at) => spans.some((span) => span.start === at))
    if (tuplet && num % 2 === 0 && struck && pieces.every((piece) => piece === BEAT / num))
      found.push({ ...window, tuplet })
  }
  return found
}

const overlapping = (list: readonly Span[], window: Span) =>
  list.some((each) => each.start < window.end && window.start < each.end)

const smallestIn = (tuplet: Tuplet, meter: Meter) =>
  Math.min(
    ...valuesOf(meter, tuplet)
      .filter((duration) => duration.dots === 0)
      .map((duration) => ticksOf(duration, meter)),
  )

function markedWindows(
  spans: readonly MarkedSpan[],
  meter: Meter,
  barTicks: Tick,
  boundaries: readonly Tick[],
): TupletSpan[] {
  const found: TupletSpan[] = []
  for (const span of spans) {
    const ratio = span.notes?.find((n) => !n.tiedFrom && n.marks?.ratio)?.marks?.ratio
    const window = ratio && ratioWindow(ratio, meter)
    if (!window) continue
    const placed = { start: span.start, end: span.start + window.ticks, tuplet: window.tuplet }
    const step = smallestIn(window.tuplet, meter)
    const fits =
      placed.start % finestValue(meter) === 0 &&
      placed.end <= barTicks &&
      !overlapping(found, placed) &&
      !spans.some((other) => other.start < placed.end && placed.end < other.end) &&
      boundaries
        .filter((at) => at > placed.start && at < placed.end)
        .every((at) => (at - placed.start) % step === 0)
    if (fits) found.push(placed)
  }
  return found
}

const NOTE_SIGNS = 2

function signsFor(length: Tick, meter: Meter, tuplet?: Tuplet): number {
  let left = length
  let signs = 0
  for (const value of valuesOf(meter, tuplet)) {
    const ticks = ticksOf(value, meter)
    while (left >= ticks) {
      left -= ticks
      signs += NOTE_SIGNS + value.dots
    }
  }
  return left > 0 ? Math.max(NOTE_SIGNS, signs) : signs
}

function signsIn(spans: readonly Span[], window: TupletSpan, meter: Meter): number {
  const grid = finestValue(meter)
  const outside = (start: Tick, end: Tick) => {
    if (end <= start) return 0
    return start % grid === 0 && end % grid === 0 ? signsFor(end - start, meter) : NOTE_SIGNS
  }
  return spans.reduce((sum, { start, end }) => {
    const inside = Math.min(end, window.end) - Math.max(start, window.start)
    return (
      sum +
      outside(start, Math.min(end, window.start)) +
      signsFor(Math.max(0, inside), meter, window.tuplet) +
      outside(Math.max(start, window.end), end)
    )
  }, 0)
}

export function voiceGrid(spans: readonly MarkedSpan[], meter: Meter, barTicks: Tick): VoiceGrid {
  const grid = finestValue(meter)
  const boundaries = [...new Set(spans.flatMap(({ start, end }) => [start, end]))].sort(
    (a, b) => a - b,
  )
  const marked = markedWindows(spans, meter, barTicks, boundaries)
  const tuplets: TupletSpan[] = [
    ...marked,
    ...evenBeats(spans, meter, barTicks).filter((each) => !overlapping(marked, each)),
  ]
  const overlaps = (window: Span) => overlapping(tuplets, window)
  const crossed = (window: Span) =>
    spans.some(
      (span) =>
        (span.start < window.start && window.start < span.end) ||
        (span.start < window.end && window.end < span.end),
    )
  const off = boundaries.filter((at) => at > 0 && at < barTicks && at % grid !== 0)
  for (const at of off) {
    if (tuplets.some((each) => each.start < at && at < each.end)) continue
    const candidates = WINDOWS.flatMap((length) => {
      const fromStart = Math.floor(at / length) * length
      const fromEnd = barTicks - Math.ceil((barTicks - at) / length) * length
      const starts = barTicks % length === 0 ? [fromStart] : [fromStart, fromEnd]
      return starts.flatMap((start) => {
        const window = { start, end: start + length }
        if (start < 0 || window.end > barTicks || overlaps(window)) return []
        const { inner, pieces } = inside(window, boundaries)
        const fit = fitOf(window, inner, pieces, meter)
        return fit
          ? [
              {
                window,
                fit,
                clean: !crossed(window),
                signs: signsIn(spans, { ...window, tuplet: fit.tuplet }, meter),
              },
            ]
          : []
      })
    })
    const best = candidates.sort(
      (a, b) =>
        b.fit.grid - a.fit.grid ||
        a.signs - b.signs ||
        Number(b.clean) - Number(a.clean) ||
        rank(a.window.end - a.window.start) - rank(b.window.end - b.window.start),
    )[0]
    if (best) tuplets.push({ ...best.window, tuplet: best.fit.tuplet })
  }
  tuplets.sort((a, b) => a.start - b.start)
  const within = (tick: Tick) => tuplets.some((each) => each.start < tick && tick < each.end)
  return {
    place: (tick) => (tick % grid === 0 || within(tick) ? tick : Math.round(tick / grid) * grid),
    tupletAt: (tick) => tuplets.find((each) => each.start <= tick && tick < each.end) ?? null,
    nextTuplet: (tick) => tuplets.find((each) => each.start > tick)?.start ?? null,
  }
}

const beatOf = (tick: Tick) => Math.floor(tick / BEAT)

const simpleSyncopation = (at: Tick, length: Tick, duration: Duration, meter: Meter) =>
  !isCompound(meter) &&
  duration.dots === 0 &&
  length === BEAT &&
  at % BEAT === BEAT / 2 &&
  Math.floor(at / (2 * BEAT)) === Math.floor((at + length - 1) / (2 * BEAT))

function allowed(
  at: Tick,
  duration: Duration,
  {
    meter,
    barTicks,
    end,
    syncopations,
  }: { meter: Meter; barTicks: Tick; end: Tick; syncopations: Syncopations },
): boolean {
  const length = ticksOf(duration, meter)
  if (at + length > end) return false
  if (syncopations === 'simple' && simpleSyncopation(at, length, duration, meter)) return true
  if (length >= BEAT) {
    const endsAt = (at + length) % BEAT
    const endsWell = endsAt === 0 || (!isCompound(meter) && endsAt === BEAT / 2)
    const middle = barTicks / 2
    const crossesMiddle = barTicks === 4 * BEAT && at !== 0 && at < middle && at + length > middle
    return at % BEAT === 0 && endsWell && !crossesMiddle
  }
  const beatStart = beatOf(at) * BEAT
  const undotted = ticksOf({ ...duration, dots: 0 }, meter)
  return at + length <= beatStart + BEAT && (at - beatStart) % (undotted / 2) === 0
}

function allowedIn(at: Tick, duration: Duration, window: TupletSpan, end: Tick, meter: Meter) {
  const length = ticksOf(duration, meter)
  const undotted = ticksOf({ ...duration, dots: 0 }, meter)
  return at + length <= end && (at - window.start) % (undotted / 2) === 0
}

export interface SpelledPiece {
  readonly tick: Tick
  readonly duration: Duration
}

export function spellSpan(
  span: Span,
  {
    meter,
    barTicks,
    grid,
    forced = false,
    syncopations = 'atBeats',
  }: {
    meter: Meter
    barTicks: Tick
    grid: VoiceGrid
    forced?: boolean
    syncopations?: Syncopations
  },
): SpelledPiece[] {
  const pieces: SpelledPiece[] = []
  let at = span.start
  while (at < span.end) {
    const window = grid.tupletAt(at)
    const next = grid.nextTuplet(at)
    const end = window ? Math.min(span.end, window.end) : Math.min(span.end, next ?? span.end)
    const duration = window
      ? valuesOf(meter, window.tuplet).find((value) => allowedIn(at, value, window, end, meter))
      : valuesOf(meter).find((value) =>
          forced
            ? at + ticksOf(value, meter) <= end
            : allowed(at, value, { meter, barTicks, end, syncopations }),
        )
    if (!duration && end - at < finestValue(meter)) {
      at = end
      continue
    }
    if (!duration) throw new RangeError(`No value writes ${at}–${span.end} in ${meter}`)
    pieces.push({ tick: at, duration })
    at += ticksOf(duration, meter)
  }
  return pieces
}

export function syncopatesBar(
  span: Span,
  voice: readonly Span[],
  meter: Meter,
  barTicks: Tick,
): boolean {
  if (isCompound(meter) || barTicks !== 4 * BEAT) return false
  if (span.start !== BEAT || span.end !== 3 * BEAT) return false
  const others = voice.filter((each) => each.start !== span.start)
  return (
    others.length > 0 &&
    others.every(
      ({ start, end }) => (start === 0 && end === BEAT) || (start === 3 * BEAT && end === barTicks),
    )
  )
}

export function splitAtBeats(voice: readonly Span[], meter: Meter, barTicks: Tick): Span[] {
  const grid = voiceGrid(voice, meter, barTicks)
  return voice.filter((span) => {
    const oneValue =
      span.start % finestValue(meter) === 0 &&
      span.end <= barTicks &&
      grid.tupletAt(span.start) === null &&
      valuesOf(meter).some((value) => ticksOf(value, meter) === span.end - span.start)
    return (
      oneValue &&
      !syncopatesBar(span, voice, meter, barTicks) &&
      spellSpan(span, { meter, barTicks, grid, syncopations: 'simple' }).length > 1
    )
  })
}

interface Beat extends Span {
  readonly index: number
}

function beatAt(at: Tick, beats: readonly Tick[]): Beat {
  let start = 0
  for (let index = 0; ; index += 1) {
    const end = start + (beats[index % beats.length] ?? BEAT)
    if (at < end) return { index, start, end }
    start = end
  }
}

function restFits(at: Tick, duration: Duration, beat: Beat, joined: number, meter: Meter) {
  const length = ticksOf(duration, meter)
  const beatLength = beat.end - beat.start
  const from = at - beat.start
  if (length >= beatLength) {
    const count = length / beatLength
    return from === 0 && isPowerOfTwo(count) && count <= joined && beat.index % count === 0
  }
  if (at + length > beat.end) return false
  const inThrees = !isPlainValue(beatLength, meter)
  if (duration.dots > 0) return !inThrees && from === 0 && length < BEAT
  return from % length === 0 && (from === 0 || !inThrees || length <= beatLength / 3)
}

export function spellRests(
  span: Span,
  { meter, barTicks, grid }: { meter: Meter; barTicks: Tick; grid: VoiceGrid },
): SpelledPiece[] {
  const beats = meterBeats(meter)
  const even = beats.every((each) => each === beats[0]) && isPowerOfTwo(beats.length)
  const joined = even && barTicks === ticksPerBar(meter) ? beats.length : 1
  const values = valuesOf(meter).filter(({ dots }) => dots <= 1)
  const pieces: SpelledPiece[] = []
  let at = span.start
  while (at < span.end) {
    const window = grid.tupletAt(at)
    const end = Math.min(span.end, window?.end ?? grid.nextTuplet(at) ?? span.end)
    if (window) {
      pieces.push(...spellSpan({ start: at, end }, { meter, barTicks, grid }))
      at = end
      continue
    }
    const beat = beatAt(at, beats)
    const inside = values.filter((value) => at + ticksOf(value, meter) <= end)
    const duration =
      inside.find((value) => restFits(at, value, beat, joined, meter)) ?? inside.at(-1)
    if (!duration) break
    pieces.push({ tick: at, duration })
    at += ticksOf(duration, meter)
  }
  return pieces
}
