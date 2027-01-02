import { beatIsDotted, TICKS_PER_BEAT, type Meter, type NoteMarks, type Tick } from '@piano/music'
import { beatAt, evenBeats, lengthOf, type BarBeats, type Beat } from './beats'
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

interface MarkedSpan extends Span {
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
  for (const num of COUNTS[beatIsDotted(meter) ? 'compound' : 'simple']) {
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

function duplets(spans: readonly Span[], meter: Meter, barTicks: Tick): TupletSpan[] {
  if (!beatIsDotted(meter)) return []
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

export function voiceGrid(
  spans: readonly MarkedSpan[],
  meter: Meter,
  barTicks: Tick,
  rests: readonly MarkedSpan[] = [],
): VoiceGrid {
  const grid = finestValue(meter)
  const boundaries = [...new Set(spans.flatMap(({ start, end }) => [start, end]))].sort(
    (a, b) => a - b,
  )
  const marked = markedWindows([...spans, ...rests], meter, barTicks, boundaries)
  const tuplets: TupletSpan[] = [
    ...marked,
    ...duplets(spans, meter, barTicks).filter((each) => !overlapping(marked, each)),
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

const isSimple = (beat: Beat, meter: Meter) => isPlainValue(lengthOf(beat), meter)

function inPulseRun(pulse: Beat, { groups, pulses }: BarBeats): number {
  const from = beatAt(groups, pulse.start)?.start ?? 0
  const others = pulses.slice(0, pulse.index).toReversed()
  const broken = others.findIndex((each) => each.start < from || lengthOf(each) !== lengthOf(pulse))
  return broken < 0 ? others.length : broken
}

function simpleSyncopation(
  piece: Span,
  span: Span,
  pulse: Beat,
  bar: BarBeats,
  meter: Meter,
): boolean {
  const { start, end } = piece
  const next = bar.pulses[pulse.index + 1]
  return (
    start === span.start &&
    end === span.end &&
    isSimple(pulse, meter) &&
    next !== undefined &&
    beatAt(bar.groups, next.start) === beatAt(bar.groups, pulse.start) &&
    lengthOf(next) === lengthOf(pulse) &&
    end - start === lengthOf(pulse) &&
    start - pulse.start === lengthOf(pulse) / 2 &&
    inPulseRun(pulse, bar) % 2 === 0
  )
}

const isQuadruple = (beats: readonly Beat[]) => beats.length === 4 && evenBeats(beats)

const crossesMiddle = ({ start, end }: Span, beats: readonly Beat[]): boolean => {
  const middle = beats[2]?.start ?? 0
  return isQuadruple(beats) && start !== 0 && start < middle && end > middle
}

function crossesGroups({ start, end }: Span, dots: number, { groups, ticks }: BarBeats): boolean {
  const crossed = groups.filter((each) => each.start < end && start < each.end)
  if (crossed.length <= 1) return false
  if (start === 0 && end === ticks) return dots > 1
  return !evenBeats(crossed) || start !== crossed[0]?.start || end !== crossed.at(-1)?.end
}

function crossesPulses(span: Span, dots: number, bar: BarBeats, pulse: Beat, meter: Meter) {
  const crossed = bar.pulses.filter(({ start, end }) => start < span.end && span.start < end)
  const last = crossed.at(-1) ?? pulse
  const even = evenBeats(crossed)
  if (span.end === last.end) return even || dots <= 1
  return even && isSimple(pulse, meter) && span.end - last.start === lengthOf(last) / 2
}

function allowed(
  at: Tick,
  duration: Duration,
  {
    meter,
    bar,
    end,
    span,
    syncopations,
  }: { meter: Meter; bar: BarBeats; end: Tick; span: Span; syncopations: Syncopations },
): boolean {
  const piece = { start: at, end: at + ticksOf(duration, meter) }
  const pulse = beatAt(bar.pulses, at)
  if (piece.end > end || !pulse) return false
  if (syncopations === 'simple' && simpleSyncopation(piece, span, pulse, bar, meter)) return true
  if (piece.end <= pulse.end) {
    const undotted = ticksOf({ ...duration, dots: 0 }, meter)
    const mayBeDottedTwice = at === pulse.start || piece.end === end
    return (duration.dots <= 1 || mayBeDottedTwice) && (at - pulse.start) % (undotted / 2) === 0
  }
  return (
    at === pulse.start &&
    crossesPulses(piece, duration.dots, bar, pulse, meter) &&
    !crossesGroups(piece, duration.dots, bar) &&
    !crossesMiddle(piece, bar.beats) &&
    !crossesMiddle(piece, bar.pulses)
  )
}

function allowedIn(at: Tick, duration: Duration, window: TupletSpan, end: Tick, meter: Meter) {
  const length = ticksOf(duration, meter)
  const undotted = ticksOf({ ...duration, dots: 0 }, meter)
  return at + length <= end && (at - window.start) % (undotted / 2) === 0
}

interface SpelledPiece {
  readonly tick: Tick
  readonly duration: Duration
}

export function spellSpan(
  span: Span,
  {
    meter,
    bar,
    grid,
    forced = false,
    syncopations = 'atBeats',
  }: {
    meter: Meter
    bar: BarBeats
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
            : allowed(at, value, { meter, bar, end, span, syncopations }),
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
  { ticks, beats, pulses }: BarBeats,
): boolean {
  const [first, second, , last] = isQuadruple(beats) ? beats : isQuadruple(pulses) ? pulses : []
  if (!first || !second || !last || !isSimple(first, meter)) return false
  if (span.start !== second.start || span.end !== last.start) return false
  const others = voice.filter((each) => each.start !== span.start)
  return (
    others.length > 0 &&
    others.every(
      ({ start, end }) =>
        (start === 0 && end === first.end) || (start === last.start && end === ticks),
    )
  )
}

export function splitAtBeats(voice: readonly Span[], meter: Meter, bar: BarBeats): Span[] {
  const grid = voiceGrid(voice, meter, bar.ticks)
  return voice.filter((span) => {
    const oneValue =
      span.start % finestValue(meter) === 0 &&
      span.end <= bar.ticks &&
      grid.tupletAt(span.start) === null &&
      valuesOf(meter).some((value) => ticksOf(value, meter) === span.end - span.start)
    return (
      oneValue &&
      !syncopatesBar(span, voice, meter, bar) &&
      spellSpan(span, { meter, bar, grid, syncopations: 'simple' }).length > 1
    )
  })
}

function restFits(at: Tick, duration: Duration, beat: Beat, joined: number, meter: Meter) {
  const length = ticksOf(duration, meter)
  const beatLength = lengthOf(beat)
  const from = at - beat.start
  if (length >= beatLength) {
    const count = length / beatLength
    return from === 0 && isPowerOfTwo(count) && count <= joined && beat.index % count === 0
  }
  if (at + length > beat.end) return false
  const inThrees = !isSimple(beat, meter)
  if (duration.dots > 0) return !inThrees && from === 0 && length < BEAT
  return from % length === 0 && (from === 0 || !inThrees || length <= beatLength / 3)
}

const joinedBeats = ({ ticks, beats }: BarBeats): number =>
  evenBeats(beats) && isPowerOfTwo(beats.length) && beats.at(-1)?.end === ticks ? beats.length : 1

export function spellRests(
  span: Span,
  { meter, bar, grid }: { meter: Meter; bar: BarBeats; grid: VoiceGrid },
): SpelledPiece[] {
  const joined = joinedBeats(bar)
  const values = valuesOf(meter).filter(({ dots }) => dots <= 1)
  const pieces: SpelledPiece[] = []
  let at = span.start
  while (at < span.end) {
    const window = grid.tupletAt(at)
    const end = Math.min(span.end, window?.end ?? grid.nextTuplet(at) ?? span.end)
    if (window) {
      pieces.push(...spellSpan({ start: at, end }, { meter, bar, grid }))
      at = end
      continue
    }
    const beat = beatAt(bar.beats, at)
    const inside = values.filter((value) => at + ticksOf(value, meter) <= end)
    const duration =
      inside.find((value) => beat && restFits(at, value, beat, joined, meter)) ?? inside.at(-1)
    if (!duration) break
    pieces.push({ tick: at, duration })
    at += ticksOf(duration, meter)
  }
  return pieces
}
