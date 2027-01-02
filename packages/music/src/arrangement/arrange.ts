import type { PlacedNote } from '@piano/music/arrangement'
import {
  forcesIn,
  type BarForce,
  barMarksOf,
  clefsInForce,
  HOME_CLEF,
  withoutBarMarks,
  beatsBefore,
  isSplitBar,
  playOrder,
  writtenOutCloses,
  beatUnit,
  beatsToTicks,
  chordSymbol,
  EACH_HAND,
  keyMovedTo,
  midi,
  onThePiano,
  pedalLine,
  partitionPoint,
  pitchClass,
  sameKey,
  spellChord,
  tempoOfMark,
  transposeChord,
  TICKS_PER_BEAT,
  transposeNote,
  transposition,
  writtenKey,
  type Hand,
  type Inversion,
  type Key,
  type Midi,
  type SpelledNote,
  type Tick,
  FERMATAS,
  fingerPart,
  type NoteMarks,
  playsOnPass,
  type PlacedRest,
  endPartOf,
  samePart,
  tiedPitches,
  type PartPlace,
  type PlacedSpan,
} from '@piano/music'
import {
  bassOf,
  chordContext,
  type RightHandPosition,
  spellInChord,
  tokenNotes,
  type ChordContext,
} from './chord-context'
import { barPulses, eventsIn, groupAt, type FigurePlace } from './bar-pulses'
import {
  barAt,
  heldIntoEndings,
  unrolled,
  unrolledSpans,
  type HeldIntoEndings,
  type PlayedBars,
} from './unfold'
import {
  barsOfChart,
  type BeatGroup,
  type Chart,
  type ChartBar,
  type ChartChord,
  type EventFigure,
  type EventPattern,
  type Figure,
  type FigureEvent,
  type TunePattern,
  type Pattern,
  type Performance,
  type PerformanceBar,
  type PerformanceNote,
  type PerformedChord,
  type StaffMusic,
  type StaffNote,
  type WrittenHands,
} from './types'

export interface ArrangeOptions {
  readonly tonic: SpelledNote
  readonly keepSignature?: boolean
  readonly keepChordSymbols?: boolean
  readonly pattern: Pattern
  readonly methods?: ReadonlyMap<string, Pattern>
  readonly sections?: readonly (Pattern | undefined)[]
  readonly rh?: Figure
  readonly lh?: EventFigure
  readonly staves?: readonly StaffMusic[]
  readonly hearTune?: boolean
  readonly inversion?: Inversion
  readonly nearest?: boolean
  readonly unfold?: boolean
  readonly again?: boolean
  readonly tempo?: number
}

const VELOCITY = {
  left: 0.2,
  right: 0.12,
  accent: 0.17,
  tune: 0.19,
  harmony: 0.11,
  staff: 0.17,
} as const

const USUAL_NOTE_VELOCITY = 64

const played = (velocity: number | undefined, usual: number): number =>
  velocity === undefined ? usual : (velocity / USUAL_NOTE_VELOCITY) * usual

interface PlacedChord {
  readonly chord: ChartChord
  readonly startTick: Tick
  readonly durationTicks: Tick
  readonly bar: number
  readonly offsetInBar: Tick
  readonly inPickup: boolean
}

interface Layout extends PlayedBars {
  readonly chords: readonly PlacedChord[]
  readonly hands: readonly (WrittenHands | undefined)[]
  readonly ossia: readonly (WrittenHands | undefined)[]
  readonly systemEnds: ReadonlySet<number>
  readonly totalTicks: Tick
  readonly forced: readonly BarForce[]
}

interface WrittenBar {
  readonly bar: ChartBar
  readonly section: number
  readonly system: number
  readonly systemEnd: boolean
}

const writtenBars = (chart: Chart): WrittenBar[] =>
  chart.sections.flatMap((section, sectionIndex) =>
    section.systems.flatMap((system, systemIndex) =>
      system.map((bar, barInSystem) => ({
        bar,
        section: sectionIndex,
        system: systemIndex,
        systemEnd: barInSystem === 0 || barInSystem === system.length - 1,
      })),
    ),
  )

export const inForce = (chart: Chart): BarForce[] =>
  forcesIn(
    chart,
    writtenBars(chart).map(({ bar }) => bar),
  )

function chartInOrder(
  chart: Chart,
  unfold: boolean,
  again: boolean,
): { written: number; pass: number; bar: WrittenBar }[] {
  const all = writtenBars(chart)
  const marks = all.map(({ bar }) => bar)
  const order = unfold ? playOrder(marks, again) : all.map((_, i) => i)
  const closes = writtenOutCloses(marks, order)
  const passes = new Map<number, number>()
  return order.flatMap((written, i) => {
    const place = all[written]
    if (!place) return []
    if (!unfold) return [{ written, pass: 1, bar: place }]
    const pass = (passes.get(written) ?? 0) + 1
    passes.set(written, pass)
    const { barline } = place.bar
    const plain = withoutBarMarks(place.bar)
    const kept =
      closes && i === order.length - 1
        ? { ...plain, barline: 'final' as const }
        : barline === 'repeat' || barline === undefined
          ? plain
          : { ...plain, barline }
    return [{ written, pass, bar: { ...place, bar: kept } }]
  })
}

interface IndexedNote extends PerformanceNote {
  readonly index: number
}

function tieNotes(notes: PerformanceNote[], spans: readonly PlacedSpan[]) {
  const ties = spans.flatMap((span) => (span.kind === 'tie' ? [span] : []))
  if (ties.length === 0) return
  const startingAt = new Map<Tick, IndexedNote[]>()
  notes.forEach((n, index) => {
    const placed = { ...n, index }
    const beside = startingAt.get(n.startTick)
    if (beside) beside.push(placed)
    else startingAt.set(n.startTick, [placed])
  })
  const placedAt = (tick: Tick, part: PartPlace) =>
    (startingAt.get(tick) ?? []).filter((n) => samePart(n, part))
  const change = (index: number, into: (note: PerformanceNote) => Partial<PerformanceNote>) => {
    const note = notes[index]
    if (note) notes[index] = { ...note, ...into(note) }
  }
  for (const span of ties.toSorted((a, b) => b.from - a.from)) {
    const { grace } = span
    const starting = placedAt(span.from, span)
    const ending = placedAt(span.to, endPartOf(span))
    for (const { start, end } of tiedPitches(span, starting, ending)) {
      if (grace === undefined) {
        const until = notes[end.index]?.heldUntil ?? end.startTick + end.durationTicks
        change(end.index, () => ({ heldFrom: start.startTick }))
        change(start.index, () => ({ heldUntil: until }))
        continue
      }
      const graces = start.marks?.grace ?? []
      if (end.index === start.index || !graces[grace]?.appoggiatura)
        change(end.index, () => ({ fromGrace: graces.length - grace }))
      change(start.index, ({ tiedGraces }) => ({ tiedGraces: [...(tiedGraces ?? []), grace] }))
    }
  }
}

function layOut(chart: Chart, unfold = false, again = false): Layout {
  const chords: PlacedChord[] = []
  const bars: PerformanceBar[] = []
  const hands: (WrittenHands | undefined)[] = []
  const ossia: (WrittenHands | undefined)[] = []
  const systemEnds = new Set<number>()
  const passes: number[] = []
  const written = barsOfChart(chart)
  const forces = inForce(chart)
  const counted = written.map((bar, index) => ({ ...bar, meter: forces[index]?.meter }))
  const forced: BarForce[] = []
  let tick = 0
  const clefs = clefsInForce(written)
  let previous = -1
  for (const played of chartInOrder(chart, unfold, again)) {
    const jumped = played.written !== previous + 1
    previous = played.written
    const { bar, section: sectionIndex, system: systemIndex, systemEnd: systemEnd } = played.bar
    const index = bars.length
    const barStart = tick
    const before = beatsToTicks(beatsBefore(counted, played.written, chart.meter))
    passes.push(played.pass)
    if (systemEnd) systemEnds.add(index)
    tick += beatsToTicks(bar.beatsBeforeChords ?? 0)
    const chordIndexes = bar.chords.map((chord) => {
      const durationTicks = beatsToTicks(chord.beats)
      chords.push({
        chord,
        startTick: tick,
        durationTicks,
        bar: index,
        offsetInBar: before + tick - barStart,
        inPickup: before > 0,
      })
      tick += durationTicks
      return chords.length - 1
    })
    tick = barStart + beatsToTicks(bar.beats)
    hands.push(bar.hands)
    ossia.push(bar.ossia)
    const force = forces[played.written] ?? { key: chart.key, meter: chart.meter }
    forced.push(force)
    const meter = force.meter === chart.meter ? undefined : force.meter
    bars.push({
      startTick: barStart,
      beats: bar.beats,
      ...(isSplitBar(counted, played.written, chart.meter) ? { split: true as const } : {}),
      section: sectionIndex,
      system: systemIndex,
      chords: chordIndexes,
      ...(meter ? { meter } : {}),
      ...(force.grouping ? { grouping: force.grouping } : {}),
      ...(force.timeAnnounced ? { timeAnnounced: true as const } : {}),
      ...barMarksOf(bar),
      ...(jumped && index > 0
        ? { clefs: clefs[played.written] ?? HOME_CLEF }
        : bar.clefs
          ? { clefs: bar.clefs }
          : {}),
      ...(unfold ? { written: played.written } : {}),
    })
  }
  return { chords, bars, hands, ossia, systemEnds, totalTicks: tick, passes, forced }
}

function chordAt(chords: readonly PlacedChord[], tick: Tick): number | undefined {
  const index = partitionPoint(chords, (placed) => placed.startTick <= tick) - 1
  const placed = chords[index]
  return placed && tick < placed.startTick + placed.durationTicks ? index : undefined
}

const FERMATA_MARKS: ReadonlySet<string> = new Set(FERMATAS)

const timesTheMusic = (marks: NoteMarks): boolean =>
  marks.expression !== undefined ||
  marks.tempoEquation !== undefined ||
  marks.swing !== undefined ||
  (marks.articulations ?? []).some((each) => FERMATA_MARKS.has(each))

export function transposeNotes<N extends { readonly midi: Midi; readonly spelled: SpelledNote }>(
  notes: readonly N[],
  from: SpelledNote,
  to: SpelledNote,
): N[] {
  const semitones = transposition(from, to)
  return notes.map((n) => ({
    ...n,
    midi: midi(n.midi + semitones),
    spelled: transposeNote(n.spelled, from, to, 2),
  }))
}

interface KeyMove {
  readonly from: SpelledNote
  readonly to: SpelledNote
}

function movedWithGraces<
  N extends {
    readonly midi: Midi
    readonly spelled: SpelledNote
    readonly startTick: Tick
    readonly marks?: NoteMarks
  },
>(notes: readonly N[], moveAt: (tick: Tick) => KeyMove): N[] {
  return notes.flatMap((n) => {
    const { from, to } = moveAt(n.startTick)
    const moved = transposeNotes([n], from, to)
    const grace = n.marks?.grace
    if (!grace) return moved
    const graces = transposeNotes(grace, from, to).map((g) => ({ ...g, midi: onThePiano(g.midi) }))
    return moved.map((each) => ({ ...each, marks: { ...n.marks, grace: graces } }))
  })
}

const VOICED_TOKENS = new Set(['chord', 'upper-voices', 'voice'])

const playsVoiced = (figure: EventFigure): boolean =>
  figure.events.some((event) => event.tones.some((tone) => VOICED_TOKENS.has(tone.token.kind)))

const isTunePattern = (pattern: Pattern): pattern is TunePattern => pattern.rh.kind === 'tune'

function patternFor(
  method: string | undefined,
  section: number,
  options: ArrangeOptions,
  hasTune: boolean,
) {
  const planned = method === undefined ? undefined : options.methods?.get(method)
  const pattern = planned ?? options.sections?.[section] ?? options.pattern
  return isTunePattern(pattern) && !hasTune ? pattern.withoutTune : pattern
}

const playable = (figure: Figure, hasTune: boolean): Figure =>
  figure.kind === 'tune' && !hasTune ? figure.withoutTune : figure

const inBar = (figure: Figure, atSystemEnd: boolean): Figure =>
  figure.kind === 'tune' && figure.use === 'ends' && !atSystemEnd ? figure.between : figure

interface Window {
  readonly from: Tick
  readonly to: Tick
  readonly at: Tick
  readonly chord: number
  readonly pickup: boolean
}

function eventsHeard(events: readonly FigureEvent[], { from, to, pickup }: Window) {
  const begun = events.filter((event) => event.start >= from && event.start < to)
  return begun.length > 0 || pickup
    ? begun
    : events.filter((event) => event.start < from && event.start + event.duration > from)
}

function playFigure(
  figure: EventFigure,
  context: ChordContext,
  hand: Hand,
  window: Window,
  place: FigurePlace,
): PerformanceNote[] {
  const events = eventsIn(figure, context.major, place)
  return eventsHeard(events, window).flatMap((event) => {
    const start = Math.max(event.start, window.from)
    const duration = Math.min(event.start + event.duration, window.to) - start
    const played = event.tones.flatMap((tone) =>
      tokenNotes(tone.token, context).map((sounded) => ({ ...sounded, finger: tone.finger })),
    )
    const struck = played.filter((p, i) => played.findIndex((q) => q.midi === p.midi) === i)
    return struck.map((p): PerformanceNote => {
      const { finger } = p
      return {
        midi: p.midi,
        spelled: p.spelled,
        hand,
        ...(finger === undefined ? {} : { finger }),
        startTick: window.at + start - window.from,
        durationTicks: duration,
        velocity: hand === 'lh' ? VELOCITY.left : event.accent ? VELOCITY.accent : VELOCITY.right,
        chord: window.chord,
      }
    })
  })
}

interface Line<N> {
  readonly notes: readonly N[]
  readonly longest: Tick
}

interface Lasting {
  readonly startTick: Tick
  readonly durationTicks: Tick
}

const lineOf = <N extends Lasting>(notes: readonly N[]): Line<N> => ({
  notes,
  longest: notes.reduce((longest, n) => Math.max(longest, n.durationTicks), 0),
})

function soundingBetween<N extends Lasting>(line: Line<N>, start: Tick, end: Tick): N[] {
  const first = partitionPoint(line.notes, (n) => n.startTick + line.longest <= start)
  const after = partitionPoint(line.notes, (n) => n.startTick < end)
  return line.notes.slice(first, after).filter((n) => n.startTick + n.durationTicks > start)
}

function harmonyUnder(tune: Midi, context: ChordContext): Midi[] {
  return context.pitchClasses
    .filter((pc) => pc !== pitchClass(tune))
    .map((pc) => tune - pitchClass(tune - pc))
    .filter((m) => tune - m >= 2)
    .sort((a, b) => b - a)
    .slice(0, 2)
    .map(midi)
}

type HeardMarks = (marks: NoteMarks | undefined) => boolean

const playTune = (
  tune: readonly StaffNote[],
  chordOf: (tick: Tick) => number | undefined,
  heard: HeardMarks,
): PerformanceNote[] =>
  tune.map((n) => {
    const chord = chordOf(n.startTick)
    return {
      midi: n.midi,
      spelled: n.spelled,
      hand: 'rh',
      ...(n.voice ? { voice: n.voice } : {}),
      ...(heard(n.marks) ? {} : { silent: true }),
      velocity: VELOCITY.tune,
      startTick: n.startTick,
      durationTicks: n.durationTicks,
      ...(chord === undefined ? {} : { chord }),
      ...(n.marks ? { marks: n.marks } : {}),
      ...(n.lyrics ? { lyrics: n.lyrics } : {}),
    }
  })

const playHarmony = (
  tune: readonly StaffNote[],
  context: ChordContext,
  chord: number,
  start: Tick,
  end: Tick,
): PerformanceNote[] =>
  tune.flatMap((n) => {
    const startTick = Math.max(n.startTick, start)
    const durationTicks = Math.min(n.startTick + n.durationTicks, end) - startTick
    return spellInChord(context, harmonyUnder(n.midi, context)).map((under) => ({
      ...under,
      hand: 'rh',
      velocity: VELOCITY.harmony,
      startTick,
      durationTicks,
      chord,
    }))
  })

function playWritten(
  written: readonly PlacedNote[],
  hand: Hand,
  chordOf: (tick: Tick) => number | undefined,
  heard: HeardMarks,
): PerformanceNote[] {
  return written.map((n): PerformanceNote => {
    const { marks, startTick } = n
    const chord = chordOf(startTick)
    return {
      ...(marks ? { marks } : {}),
      ...(marks?.slash || marks?.mute || !heard(marks) ? { silent: true } : {}),
      midi: onThePiano(n.midi),
      spelled: n.spelled,
      hand,
      ...(n.finger === undefined ? {} : { finger: n.finger }),
      ...(n.lyrics ? { lyrics: n.lyrics } : {}),
      ...(n.voice ? { voice: n.voice } : {}),
      ...(n.cross ? { cross: n.cross } : {}),
      ...(n.courtesy ? { courtesy: n.courtesy } : {}),
      startTick,
      durationTicks: n.durationTicks,
      velocity: played(marks?.velocity, hand === 'lh' ? VELOCITY.left : VELOCITY.right),
      ...(chord === undefined ? {} : { chord }),
    }
  })
}

function keepUnder(notes: PerformanceNote[], left: ReadonlySet<PerformanceNote>) {
  const sorted = notes.filter((n) => n.hand === 'rh').sort((a, b) => a.startTick - b.startTick)
  const right = lineOf(sorted)
  notes.forEach((n, i) => {
    if (!left.has(n)) return
    const over = soundingBetween(right, n.startTick, n.startTick + n.durationTicks)
    const lowest = over.reduce((low, each) => Math.min(low, each.midi), Infinity)
    let key: number = n.midi
    while (key > lowest) key -= 12
    if (key !== n.midi) notes[i] = { ...n, midi: onThePiano(key) }
  })
}

function fingerFigures(notes: PerformanceNote[], figured: number) {
  if (figured === 0) return
  for (const hand of EACH_HAND) {
    const played = notes.flatMap((n, i) => (n.hand === hand && !n.silent ? [{ n, i }] : []))
    const fingers = fingerPart(
      played.map(({ n }) => ({
        key: n.midi,
        start: n.startTick,
        end: n.startTick + n.durationTicks,
        finger: n.finger,
      })),
      hand,
    )
    played.forEach(({ n, i }, at) => {
      const finger = fingers[at]
      if (i < figured && finger !== undefined) notes[i] = { ...n, finger }
    })
  }
}

function positionOf({ inversion, nearest }: ArrangeOptions, index: number): RightHandPosition {
  if (inversion === undefined) return null
  return index === 0 || !nearest ? inversion : 'nearest'
}

function singerOf(notes: readonly PerformanceNote[], start: Tick, end: Tick): number {
  for (const hand of EACH_HAND) {
    let found = -1
    notes.forEach((n, index) => {
      if (n.hand !== hand || n.startTick < start || n.startTick >= end) return
      const best = notes[found]
      if (
        !best ||
        n.startTick < best.startTick ||
        (n.startTick === best.startTick && n.midi > best.midi)
      )
        found = index
    })
    if (found >= 0) return found
  }
  return -1
}

function singChordWords(notes: PerformanceNote[], chords: readonly PlacedChord[]): void {
  for (const placed of chords) {
    const { words } = placed.chord
    if (!words) continue
    const at = singerOf(notes, placed.startTick, placed.startTick + placed.durationTicks)
    const singer = notes[at]
    if (singer && !singer.lyrics) notes[at] = { ...singer, lyrics: [words] }
  }
}

export function arrange(chart: Chart, options: ArrangeOptions): Performance {
  const key = keyMovedTo(chart.key, options.tonic)
  const layout = layOut(chart, options.unfold, options.again)
  const writtenKeys = layout.forced.map(({ key: own }): Key | null =>
    sameKey(own, chart.key) ? null : own,
  )
  const moved = writtenKeys.map((own): { readonly key: Key | null; readonly move: KeyMove } => {
    if (!own) return { key: null, move: { from: chart.key.tonic, to: options.tonic } }
    const tonic = transposeNote(own.tonic, chart.key.tonic, options.tonic)
    const inBar = writtenKey(keyMovedTo(own, tonic))
    return { key: inBar, move: { from: own.tonic, to: own.open ? tonic : inBar.tonic } }
  })
  const moveIn = (bar: number): KeyMove =>
    moved[bar]?.move ?? { from: chart.key.tonic, to: options.tonic }
  const moveAt = (tick: Tick): KeyMove => moveIn(barAt(layout.bars, tick))
  const writtenSpans: PlacedSpan[] = [
    ...(chart.spans ?? []),
    ...(options.staves ?? []).flatMap(({ spans }, staff) =>
      (spans ?? []).map((span) => ({ ...span, hand: 'staff' as const, staff })),
    ),
  ]
  const spans = options.unfold ? unrolledSpans(writtenSpans, chart, layout) : writtenSpans
  const held = <N extends StaffNote>(notes: readonly N[], part: PartPlace): HeldIntoEndings<N> =>
    options.unfold ? heldIntoEndings(notes, part, layout, spans) : { notes, ties: [] }
  const heldStaves = (options.staves ?? []).map(({ notes }, staff) =>
    held(options.unfold ? unrolled(notes, chart, layout) : notes, { hand: 'staff', staff }),
  )
  const staves = heldStaves.map(({ notes }) =>
    movedWithGraces(notes, moveAt).sort((a, b) => a.startTick - b.startTick),
  )
  const tuneStaff = (options.staves ?? []).findIndex(({ extra }) => !extra)
  const melody = staves[tuneStaff]
  const sung = melody?.filter(({ marks }) => !marks?.slash && !marks?.mute)
  const tune = sung?.length ? sung : null
  const heard: HeardMarks = (marks) => options.unfold === true || playsOnPass(marks, 1)
  const writtenRests: PlacedRest[] = [
    ...(chart.rests ?? []),
    ...(options.staves ?? []).flatMap(({ rests }, staff) =>
      (rests ?? []).map((rest) => ({ ...rest, hand: 'staff' as const, staff })),
    ),
  ]
  const ossiaSpans = options.unfold
    ? unrolledSpans(chart.ossiaSpans ?? [], chart, layout)
    : (chart.ossiaSpans ?? [])
  const rests = options.unfold ? unrolled(writtenRests, chart, layout) : writtenRests
  const pulses = layout.forced.map(({ meter, grouping }) => barPulses(meter, grouping))
  const chordOf = (tick: Tick) => chordAt(layout.chords, tick)
  const patternIn = (bar: number, method: string | undefined): EventPattern | TunePattern =>
    patternFor(method, layout.bars[bar]?.section ?? 0, options, tune !== null)
  const rightIn = (bar: number, method: string | undefined): Figure =>
    inBar(
      playable(options.rh ?? patternIn(bar, method).rh, tune !== null),
      layout.systemEnds.has(bar),
    )
  const isOnTheRight = (tick: Tick): boolean => {
    const placed = layout.chords[chordOf(tick) ?? -1]
    const bar = placed?.bar ?? barAt(layout.bars, tick)
    return !layout.hands[bar]?.rh && rightIn(bar, placed?.chord.method).kind === 'tune'
  }
  const onTheRight = (tune ?? []).filter((n) => isOnTheRight(n.startTick))
  const harmonised = lineOf(
    onTheRight.filter((n) => heard(n.marks) && n.durationTicks >= TICKS_PER_BEAT),
  )
  const chords: PerformedChord[] = []
  const notes: PerformanceNote[] = playTune(onTheRight, chordOf, heard)
  const leftFigure = new Set<PerformanceNote>()
  let previous: readonly Midi[] | null = null
  const movedChords = layout.chords.map(({ chord, bar }) => {
    const { from, to } = moveIn(bar)
    return transposeChord(chord, from, to)
  })
  const nextBassOf = (index: number): SpelledNote | undefined => {
    const [here, next] = [layout.chords[index], layout.chords[index + 1]]
    const chord = movedChords[index + 1]
    return here && chord && next?.startTick === here.startTick + here.durationTicks
      ? (chord.bass ?? chord.root)
      : undefined
  }

  movedChords.forEach((chord, index) => {
    const placed = layout.chords[index]
    if (!placed) return
    const tones = spellChord(chord.root, chord.quality)
    const context = chordContext(
      { root: chord.root, bass: chord.bass ?? chord.root, tones },
      previous,
      moved[placed.bar]?.key ?? key,
      positionOf(options, index),
    )
    previous = context.voiced
    const { method, look } = placed.chord
    const pattern = patternIn(placed.bar, method)
    const rh = rightIn(placed.bar, method)
    const lh = options.lh ?? pattern.lh
    const written = layout.hands[placed.bar]
    chords.push({
      ...chord,
      symbol: chordSymbol(options.keepChordSymbols ? placed.chord : chord),
      tones,
      startTick: placed.startTick,
      durationTicks: placed.durationTicks,
      bar: placed.bar,
      ...(method ? { method } : {}),
      ...(look ? { look } : {}),
      ...(written?.rh && written.lh ? {} : { pattern: pattern.id }),
      ...(rh.kind === 'events' && !written?.rh && playsVoiced(rh) ? { hand: context.voiced } : {}),
    })

    const bar = pulses[placed.bar] ?? barPulses(chart.meter, chart.grouping)
    const end = placed.startTick + placed.durationTicks
    const pickup = placed.inPickup
    const picksUp = placed.chord.beats < 2 || pickup
    if (rh.kind === 'tune' && rh.use === 'harmony' && !written?.rh) {
      const under = soundingBetween(harmonised, placed.startTick, end)
      notes.push(...playHarmony(under, context, index, placed.startTick, end))
    }
    const nextBass = nextBassOf(index)
    let at = placed.startTick
    while (at < end) {
      const tickInBar = (placed.offsetInBar + at - placed.startTick) % bar.ticks
      const group = groupAt(bar, tickInBar)
      const into = tickInBar - group.start
      const from = at === placed.startTick && picksUp ? into : 0
      const length = Math.min(group.length - into, end - at)
      const window: Window = { from, to: from + length, at, chord: index, pickup }
      const place = { group, begins: into - from, compound: bar.compound }
      const stretch =
        nextBass && at + length >= end ? { ...context, nextBass: bassOf(nextBass) } : context
      if (!written?.rh && rh.kind === 'events')
        notes.push(...playFigure(rh, stretch, 'rh', window, place))
      if (!written?.lh) {
        const left = playFigure(lh, stretch, 'lh', window, place)
        for (const n of left) leftFigure.add(n)
        notes.push(...left)
      }
      at += length
    }
  })

  const figured = notes.length
  const handsPlayed = (bars: readonly (WrittenHands | undefined)[]) => {
    const hands = EACH_HAND.map((hand) => {
      const placed = bars.flatMap((written, bar) => {
        const barStart = layout.bars[bar]?.startTick ?? 0
        const pass = layout.passes[bar] ?? 1
        return (written?.[hand] ?? [])
          .filter((n) => !options.unfold || playsOnPass(n.marks, pass))
          .map((n) => ({ ...n, startTick: barStart + n.startTick }))
      })
      const { notes: lasting, ties } = held(placed, { hand })
      return { notes: playWritten(movedWithGraces(lasting, moveAt), hand, chordOf, heard), ties }
    })
    return {
      notes: hands.flatMap((hand) => hand.notes),
      ties: hands.flatMap((hand) => hand.ties),
    }
  }
  const hands = handsPlayed(layout.hands)
  notes.push(...hands.notes)
  const ossia = handsPlayed(layout.ossia).notes.sort((a, b) => a.startTick - b.startTick)
  staves.forEach((written, staff) => {
    const extra = options.staves?.[staff]?.extra
    for (const n of written) {
      const chord = chordOf(n.startTick)
      const silent =
        n.marks?.slash !== undefined ||
        n.marks?.mute === true ||
        !heard(n.marks) ||
        (staff === tuneStaff && (!options.hearTune || isOnTheRight(n.startTick)))
      notes.push({
        midi: onThePiano(n.midi),
        spelled: n.spelled,
        hand: 'staff',
        staff,
        ...(extra ? { plays: extra.hand } : {}),
        ...(silent ? { silent } : {}),
        startTick: n.startTick,
        durationTicks: n.durationTicks,
        velocity: played(n.marks?.velocity, VELOCITY.staff),
        ...(chord === undefined ? {} : { chord }),
        ...(n.marks ? { marks: n.marks } : {}),
        ...(n.lyrics ? { lyrics: n.lyrics } : {}),
        ...(n.finger === undefined ? {} : { finger: n.finger }),
        ...(n.voice ? { voice: n.voice } : {}),
        ...(n.courtesy ? { courtesy: n.courtesy } : {}),
      })
    }
  })

  keepUnder(notes, leftFigure)
  fingerFigures(notes, figured)
  notes.sort((a, b) => a.startTick - b.startTick || a.midi - b.midi)
  singChordWords(notes, layout.chords)
  tieNotes(notes, [...spans, ...[hands, ...heldStaves].flatMap(({ ties }) => ties)])
  const onsets = new Map<Tick, number[]>()
  notes.forEach((n, i) => {
    const members = onsets.get(n.startTick)
    if (members) members.push(i)
    else onsets.set(n.startTick, [i])
  })
  const beatGroups = [...onsets].map(([tick, members]): BeatGroup => {
    const chord = chordOf(tick)
    return {
      tick,
      bar: barAt(layout.bars, tick),
      ...(chord === undefined ? {} : { chord }),
      notes: members,
    }
  })

  const marked = notes.flatMap(({ startTick, durationTicks, marks }) =>
    marks !== undefined && timesTheMusic(marks) ? [{ startTick, durationTicks, marks }] : [],
  )
  const changed = layout.bars.flatMap(({ startTick, tempoChanges }, index) => {
    const meter = layout.forced[index]?.meter ?? chart.meter
    return (tempoChanges ?? []).map((change) => ({
      startTick: startTick + (change.at ?? 0),
      durationTicks: 0,
      marks: {},
      tempo: tempoOfMark(change.tempo, change.unit ?? beatUnit(meter), meter),
    }))
  })
  const timing =
    changed.length === 0
      ? marked
      : [...marked, ...changed].sort((a, b) => a.startTick - b.startTick)
  const written = (chart.pedal ?? []).map(({ tick, ...rest }) => ({ startTick: tick, ...rest }))
  const pedal = pedalLine(
    (options.unfold
      ? unrolled(written, chart, layout, (event) => event.kind === 'up' && event.startTick > 0)
      : written
    ).map(({ startTick, ...rest }) => ({ tick: startTick, ...rest })),
  )
  return {
    key: options.keepSignature ? chart.key : key,
    meter: chart.meter,
    ...(chart.timeSymbol ? { timeSymbol: true } : {}),
    ...(chart.timeHidden ? { timeHidden: true } : {}),
    ...(chart.tempoUnit ? { tempoUnit: chart.tempoUnit } : {}),
    ...(chart.tempoText ? { tempoText: chart.tempoText } : {}),
    ...(chart.tempoTo ? { tempoTo: chart.tempoTo } : {}),
    totalTicks: layout.totalTicks,
    ...(staves.length > 0
      ? {
          staves: (options.staves ?? []).map(({ clef, transposition, extra }) => ({
            clef,
            ...(transposition ? { transposition } : {}),
            ...(extra ? { extra } : {}),
          })),
        }
      : {}),
    ...(timing.length > 0 ? { timing } : {}),
    pedal,
    bars: layout.bars.map((bar, index) => {
      const own = options.keepSignature ? writtenKeys[index] : moved[index]?.key
      const change = bar.keyChange && (options.keepSignature ? bar.keyChange : (own ?? key))
      const keyed = {
        ...bar,
        ...(own ? { key: own } : {}),
        ...(change ? { keyChange: change } : {}),
      }
      return index === 0 && options.tempo ? { ...keyed, tempo: options.tempo } : keyed
    }),
    chords,
    notes,
    ...(ossia.length > 0 ? { ossia } : {}),
    ...(spans.length > 0 ? { spans } : {}),
    ...(ossiaSpans.length > 0 ? { ossiaSpans } : {}),
    ...(rests.length > 0 ? { rests } : {}),
    beatGroups,
  }
}
