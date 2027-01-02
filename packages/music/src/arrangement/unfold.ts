import {
  beatsToTicks,
  endVoiceOf,
  partitionPoint,
  playsOnPass,
  samePart,
  type Midi,
  type NoteMarks,
  type PartPlace,
  type PlacedSpan,
  type Tick,
  type OtherVoice,
  voiceField,
  voiceOf,
} from '@piano/music'
import { barsOfChart, type Chart, type PerformanceBar } from './types'

export interface PlayedBars {
  readonly bars: readonly PerformanceBar[]
  readonly passes: readonly number[]
}

interface PlayedFrom {
  readonly pass: number
  readonly from: Tick
  readonly to: Tick
  readonly startTick: Tick
  readonly stops: Tick
}

interface Lasting {
  readonly startTick: Tick
  readonly durationTicks: Tick
}

interface HeldNote extends Lasting {
  readonly midi: Midi
  readonly marks?: NoteMarks
  readonly voice?: OtherVoice
}

export const barAt = (bars: readonly Pick<PerformanceBar, 'startTick'>[], tick: Tick): number =>
  Math.max(0, partitionPoint(bars, (bar) => bar.startTick <= tick) - 1)

function jumpAfterEach(bars: readonly PerformanceBar[]): Tick[] {
  const stops: Tick[] = bars.map(() => Infinity)
  for (let i = bars.length - 2; i >= 0; i -= 1) {
    const [here, next] = [bars[i], bars[i + 1]]
    if (here?.written === undefined || !next) continue
    stops[i] = next.written === here.written + 1 ? (stops[i + 1] ?? Infinity) : next.startTick
  }
  return stops
}

function unrolledFrom(chart: Chart, { bars, passes }: PlayedBars): PlayedFrom[] {
  const starts: Tick[] = []
  let tick = 0
  for (const bar of barsOfChart(chart)) {
    starts.push(tick)
    tick += beatsToTicks(bar.beats)
  }
  const stops = jumpAfterEach(bars)
  return bars.flatMap(({ written, startTick }, index) =>
    written === undefined
      ? []
      : [
          {
            pass: passes[index] ?? 1,
            from: starts[written] ?? 0,
            to: starts[written + 1] ?? Infinity,
            startTick,
            stops: stops[index] ?? Infinity,
          },
        ],
  )
}

export function unrolled<
  N extends { readonly startTick: Tick; readonly marks?: NoteMarks | undefined },
>(
  notes: readonly N[],
  chart: Chart,
  played: PlayedBars,
  endsABar: (n: N) => boolean = () => false,
): N[] {
  return unrolledFrom(chart, played).flatMap(({ pass, from, to, startTick }) =>
    notes
      .filter((n) =>
        endsABar(n)
          ? n.startTick > from && n.startTick <= to
          : n.startTick >= from && n.startTick < to,
      )
      .filter((n) => playsOnPass(n.marks, pass))
      .map((n) => ({ ...n, startTick: n.startTick - from + startTick })),
  )
}

export const unrolledSpans = (
  spans: readonly PlacedSpan[],
  chart: Chart,
  played: PlayedBars,
): PlacedSpan[] =>
  unrolledFrom(chart, played).flatMap(({ from, to, startTick, stops }) =>
    spans
      .filter((span) => span.from >= from && span.from < to)
      .map((span) => {
        const start = span.from - from + startTick
        return { ...span, from: start, to: start + span.to - span.from }
      })
      .filter((span) => span.kind !== 'tie' || span.to < stops),
  )

function stoppedAtJumps<N extends Lasting>(notes: readonly N[], { bars }: PlayedBars): N[] {
  const stops = jumpAfterEach(bars)
  return notes.map((n) => {
    const stop = stops[barAt(bars, n.startTick)] ?? Infinity
    return n.startTick + n.durationTicks > stop ? { ...n, durationTicks: stop - n.startTick } : n
  })
}

export interface HeldIntoEndings<N> {
  readonly notes: readonly N[]
  readonly ties: readonly PlacedSpan[]
}

function tiesGoingOn(
  into: HeldNote,
  holding: HeldNote,
  part: PartPlace,
  spans: readonly PlacedSpan[],
): PlacedSpan[] {
  return spans.flatMap((span) =>
    span.kind === 'tie' &&
    span.from === into.startTick &&
    span.voice === into.voice &&
    samePart(span, part)
      ? [
          {
            kind: 'tie' as const,
            ...(span.endsOn ? { endsOn: span.endsOn } : {}),
            endVoice: endVoiceOf(span),
            hand: part.hand,
            ...(part.staff === undefined ? {} : { staff: part.staff }),
            ...voiceField(voiceOf(holding)),
            from: holding.startTick,
            to: span.to,
          },
        ]
      : [],
  )
}

export function heldIntoEndings<N extends HeldNote>(
  notes: readonly N[],
  part: PartPlace,
  played: PlayedBars,
  spans: readonly PlacedSpan[],
): HeldIntoEndings<N> {
  const held = stoppedAtJumps(notes, played)
  const ties: PlacedSpan[] = []
  for (const into of [...held]) {
    if (!into.marks?.tieIn) continue
    const from = held.findLastIndex(
      (n) =>
        n.midi === into.midi &&
        n.startTick < into.startTick &&
        n.startTick + n.durationTicks >= into.startTick,
    )
    const holding = held[from]
    if (!holding) continue
    held[from] = {
      ...holding,
      durationTicks: Math.max(
        holding.durationTicks,
        into.startTick + into.durationTicks - holding.startTick,
      ),
    }
    ties.push(...tiesGoingOn(into, holding, part, spans))
    held.splice(held.indexOf(into), 1)
  }
  return { notes: held, ties }
}
