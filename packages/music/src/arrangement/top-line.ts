import {
  beatsToTicks,
  endPartOf,
  endVoiceOf,
  EACH_HAND,
  samePart,
  tiedPitches,
  voiceOf,
  type Hand,
  type NoteVoice,
  type PartPlace,
  type PlacedRest,
  type PlacedSpan,
  type Tick,
} from '@piano/music'
import type { Chart, ChartBar, PlacedNote } from './types'

interface KeptNote extends PlacedNote {
  readonly hand: Hand
}

const barsOf = (chart: Chart): readonly ChartBar[] =>
  chart.sections.flatMap((section) => section.systems.flat())

function startsOf(bars: readonly ChartBar[]): Tick[] {
  let at = 0
  return bars.map((bar) => {
    const start = at
    at += beatsToTicks(bar.beats)
    return start
  })
}

const endOf = (each: PlacedNote): Tick => each.startTick + each.durationTicks

export function topLine(bars: readonly ChartBar[]): PlacedNote[][] {
  const starts = startsOf(bars)
  let sounding: PlacedNote[] = []
  return bars.map((bar, place) => {
    const start = starts[place] ?? 0
    const line: PlacedNote[] = []
    const fromTheTop = (bar.hands?.rh ?? []).toSorted(
      (a, b) => a.startTick - b.startTick || b.midi - a.midi,
    )
    for (const each of fromTheTop) {
      const placed = { ...each, startTick: start + each.startTick }
      sounding = sounding.filter((other) => endOf(other) > placed.startTick)
      const covered = sounding.some(
        (other) => other.midi > placed.midi || other.startTick === placed.startTick,
      )
      if (covered) continue
      sounding.push(placed)
      line.push(each)
    }
    return line
  })
}

function keptNotes(written: readonly ChartBar[], played: readonly ChartBar[]) {
  const starts = startsOf(written)
  const kept = new Map<Tick, KeptNote[]>()
  played.forEach((bar, place) => {
    for (const hand of EACH_HAND) {
      const before = new Set(written[place]?.hands?.[hand])
      for (const each of bar.hands?.[hand] ?? []) {
        if (!before.has(each)) continue
        const startTick = (starts[place] ?? 0) + each.startTick
        const beside = kept.get(startTick) ?? []
        kept.set(startTick, [...beside, { ...each, startTick, hand }])
      }
    }
  })
  return (tick: Tick, part: PartPlace): KeptNote[] =>
    (kept.get(tick) ?? []).filter((each) => samePart(each, part))
}

function spansOfKept(
  spans: readonly PlacedSpan[],
  kept: (tick: Tick, part: PartPlace) => KeptNote[],
): PlacedSpan[] {
  const inVoice = (notes: readonly KeptNote[], voice: NoteVoice) =>
    notes.some((each) => voiceOf(each) === voice)
  return spans.filter((span) => {
    if (span.kind === 'hairpin' || span.hand === 'staff') return true
    const starting = kept(span.from, span)
    const ending = kept(span.to, endPartOf(span))
    return span.kind === 'tie'
      ? tiedPitches(span, starting, ending).length > 0
      : inVoice(starting, voiceOf(span)) && inVoice(ending, endVoiceOf(span))
  })
}

export function withBarsPlayed(
  chart: Chart,
  play: (bar: ChartBar, tune: readonly PlacedNote[], place: number) => ChartBar,
): Chart {
  const written = barsOf(chart)
  const tune = topLine(written)
  const played = written.map((bar, place) => play(bar, tune[place] ?? [], place))
  const starts = startsOf(written)
  const barAt = (tick: Tick) => starts.findLastIndex((start) => start <= tick)
  const isWritten = (tick: Tick) => played[barAt(tick)] === written[barAt(tick)]
  const keptRest = (rest: PlacedRest) =>
    rest.hand === 'staff' ||
    isWritten(rest.startTick) ||
    (rest.hand === 'rh' &&
      (rest.voice === undefined ||
        played[barAt(rest.startTick)]?.hands?.rh?.some((each) => voiceOf(each) === voiceOf(rest))))
  const spans = spansOfKept(chart.spans ?? [], keptNotes(written, played))
  const rests = (chart.rests ?? []).filter(keptRest)
  const ossiaSpans = (chart.ossiaSpans ?? []).filter((span) => isWritten(span.from))
  const { spans: _spans, rests: _rests, ossiaSpans: _ossiaSpans, ...own } = chart
  let place = 0
  return {
    ...own,
    sections: chart.sections.map((section) => ({
      ...section,
      systems: section.systems.map((system) => {
        const from = place
        place += system.length
        return played.slice(from, place)
      }),
    })),
    ...(spans.length > 0 ? { spans } : {}),
    ...(rests.length > 0 ? { rests } : {}),
    ...(ossiaSpans.length > 0 ? { ossiaSpans } : {}),
  }
}
