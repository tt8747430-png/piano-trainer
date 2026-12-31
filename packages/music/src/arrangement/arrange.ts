import {
  alreadyAnnounced,
  barMarksOf,
  clefsInForce,
  HOME_CLEF,
  withoutBarMarks,
  beatsBefore,
  isSplitBar,
  playOrder,
  writtenOutCloses,
  barTicks,
  beatUnit,
  beatsPerBar,
  beatsToTicks,
  chordBass,
  chordSymbol,
  groupTicks,
  beatIsDotted,
  keyMovedTo,
  midi,
  pedalLine,
  PIANO,
  pitchClass,
  pitchClassOf,
  sameKey,
  spellChord,
  tempoOfMark,
  TICKS_PER_BEAT,
  transposeNote,
  transposition,
  writtenKey,
  type Chord,
  type Hand,
  type Inversion,
  type Key,
  type Meter,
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
  type PlacedSpan,
} from '@piano/music'
import {
  chordContext,
  type RightHandPosition,
  spellInChord,
  tokenNotes,
  type ChordContext,
} from './chord-context'
import type {
  BeatGroup,
  Chart,
  ChartBar,
  ChartChord,
  EventFigure,
  EventPattern,
  Figure,
  FigureEvent,
  HandNote,
  TuneFigure,
  TunePattern,
  Pattern,
  Performance,
  PerformanceBar,
  PerformanceNote,
  PerformedChord,
  StaffMusic,
  StaffNote,
  WrittenHands,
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
}

interface Layout {
  readonly chords: readonly PlacedChord[]
  readonly bars: readonly PerformanceBar[]
  readonly hands: readonly (WrittenHands | undefined)[]
  readonly ossia: readonly (WrittenHands | undefined)[]
  readonly systemEnds: ReadonlySet<number>
  readonly totalTicks: Tick
  readonly pickup: Tick
  readonly forced: readonly InForce[]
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

interface InForce {
  readonly key: Key
  readonly meter: Meter
  readonly grouping?: readonly number[]
  readonly timeAnnounced?: true
}

export function inForce(chart: Chart): InForce[] {
  let now: InForce = {
    key: chart.key,
    meter: chart.meter,
    ...(chart.grouping ? { grouping: chart.grouping } : {}),
  }
  const bars = writtenBars(chart)
  const announced = alreadyAnnounced(bars.map(({ bar }) => bar.meterChange))
  return bars.map(({ bar }, at) => {
    const { meterChange, keyChange } = bar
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

function chartInOrder(
  chart: Chart,
  unfold: boolean,
  again: boolean,
): { written: number; bar: WrittenBar }[] {
  const all = writtenBars(chart)
  const marks = all.map(({ bar }) => bar)
  const order = unfold ? playOrder(marks, again) : all.map((_, i) => i)
  const closes = writtenOutCloses(marks, order)
  return order.flatMap((written, i) => {
    const place = all[written]
    if (!place) return []
    if (!unfold) return [{ written, bar: place }]
    const { barline } = place.bar
    const plain = withoutBarMarks(place.bar)
    const kept =
      closes && i === order.length - 1
        ? { ...plain, barline: 'final' as const }
        : barline === 'repeat' || barline === undefined
          ? plain
          : { ...plain, barline }
    return [{ written, bar: { ...place, bar: kept } }]
  })
}

interface PlayedFrom {
  readonly written: number
  readonly from: Tick
  readonly to: Tick
  readonly startTick: Tick
}

function unrolledFrom(chart: Chart, bars: readonly PerformanceBar[]): PlayedFrom[] {
  const starts: Tick[] = []
  let tick = 0
  for (const { bar } of writtenBars(chart)) {
    starts.push(tick)
    tick += beatsToTicks(bar.beats)
  }
  return bars.flatMap(({ written, startTick }) =>
    written === undefined
      ? []
      : [{ written, from: starts[written] ?? 0, to: starts[written + 1] ?? Infinity, startTick }],
  )
}

function unrolled<N extends { readonly startTick: Tick; readonly marks?: NoteMarks | undefined }>(
  notes: readonly N[],
  chart: Chart,
  bars: readonly PerformanceBar[],
  endsABar: (n: N) => boolean = () => false,
): N[] {
  const passes = new Map<number, number>()
  return unrolledFrom(chart, bars).flatMap(({ written, from, to, startTick }) => {
    const pass = (passes.get(written) ?? 0) + 1
    passes.set(written, pass)
    return notes
      .filter((n) =>
        endsABar(n)
          ? n.startTick > from && n.startTick <= to
          : n.startTick >= from && n.startTick < to,
      )
      .filter((n) => playsOnPass(n.marks, pass))
      .map((n) => ({ ...n, startTick: n.startTick - from + startTick }))
  })
}

const unrolledSpans = (
  spans: readonly PlacedSpan[],
  chart: Chart,
  bars: readonly PerformanceBar[],
): PlacedSpan[] =>
  unrolledFrom(chart, bars).flatMap(({ from, to, startTick }) =>
    spans
      .filter((span) => span.from >= from && span.from < to)
      .map((span) => {
        const start = span.from - from + startTick
        return { ...span, from: start, to: start + span.to - span.from }
      }),
  )

function heldIntoEndings(notes: readonly StaffNote[]): StaffNote[] {
  const held = [...notes]
  for (const into of notes) {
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
    held.splice(held.indexOf(into), 1)
  }
  return held
}

function tieNotes(notes: PerformanceNote[], spans: readonly PlacedSpan[]) {
  const ties = spans.flatMap((span) => (span.kind === 'tie' ? [span] : []))
  if (ties.length === 0) return
  const placed = notes.map((n, index) => ({ ...n, index }))
  const change = (index: number, into: (note: PerformanceNote) => Partial<PerformanceNote>) => {
    const note = notes[index]
    if (note) notes[index] = { ...note, ...into(note) }
  }
  for (const span of ties.toSorted((a, b) => b.from - a.from)) {
    const { grace } = span
    const starting = placed.filter((n) => samePart(n, span))
    const ending = placed.filter((n) => samePart(n, endPartOf(span)))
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
  const written = chart.sections.flatMap((section) => section.systems.flat())
  const forces = inForce(chart)
  const counted = written.map((bar, index) => ({ ...bar, meter: forces[index]?.meter }))
  const forced: InForce[] = []
  const pickup = beatsToTicks(beatsBefore(written, 0, forces[0]?.meter ?? chart.meter))
  let tick = 0
  const clefs = clefsInForce(written)
  let previous = -1
  for (const played of chartInOrder(chart, unfold, again)) {
    const jumped = played.written !== previous + 1
    previous = played.written
    const { bar, section: sectionIndex, system: systemIndex, systemEnd: systemEnd } = played.bar
    const index = bars.length
    const barStart = tick
    const gridStart = tick - (index === 0 ? pickup : 0)
    if (systemEnd) systemEnds.add(index)
    tick += beatsToTicks(bar.beatsBeforeChords ?? 0)
    const chordIndexes = bar.chords.map((chord) => {
      const durationTicks = beatsToTicks(chord.beats)
      chords.push({
        chord,
        startTick: tick,
        durationTicks,
        bar: index,
        offsetInBar: tick - gridStart,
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
  return { chords, bars, hands, ossia, systemEnds, totalTicks: tick, pickup, forced }
}

function sounding(starts: readonly Tick[], tick: Tick): number {
  let low = 0
  let high = starts.length - 1
  while (low < high) {
    const middle = Math.ceil((low + high) / 2)
    if ((starts[middle] ?? 0) <= tick) low = middle
    else high = middle - 1
  }
  return low
}

function chordAt(chords: readonly PlacedChord[], starts: readonly Tick[], tick: Tick) {
  const index = sounding(starts, tick)
  const placed = chords[index]
  return placed && placed.startTick <= tick && tick < placed.startTick + placed.durationTicks
    ? index
    : undefined
}

const FERMATA_MARKS: ReadonlySet<string> = new Set(FERMATAS)

const timesTheMusic = (marks: NoteMarks): boolean =>
  marks.expression !== undefined ||
  marks.tempoEquation !== undefined ||
  marks.swing !== undefined ||
  (marks.articulations ?? []).some((each) => FERMATA_MARKS.has(each))

export function transposeChord(chord: Chord, from: SpelledNote, to: SpelledNote): Chord {
  const root = transposeNote(chord.root, from, to, 2)
  if (!chord.bass) return { root, quality: chord.quality }
  return {
    root,
    quality: chord.quality,
    ...(chord.bassQuality === undefined
      ? { bass: chordBass(root, chord.quality, transposeNote(chord.bass, from, to, 2)) }
      : { bass: transposeNote(chord.bass, from, to, 2), bassQuality: chord.bassQuality }),
  }
}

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

interface BarMeter {
  readonly beats: number
  readonly compound: boolean
  readonly groups: readonly Tick[]
}

const FIGURE_TICKS = 4 * TICKS_PER_BEAT

const figuresIn = (length: Tick): Tick[] =>
  Array.from({ length: Math.ceil(length / FIGURE_TICKS) }, (_, i) =>
    Math.min(FIGURE_TICKS, length - i * FIGURE_TICKS),
  )

function groupsOf(meter: Meter): readonly Tick[] {
  if (beatIsDotted(meter)) return [barTicks(meter)]
  const groups = groupTicks(meter)
  return groups.length > 1 ? groups : figuresIn(barTicks(meter))
}

const barMeterOf = (meter: Meter): BarMeter => ({
  beats: beatsPerBar(meter),
  compound: beatIsDotted(meter),
  groups: groupsOf(meter),
})

function groupAt(groups: readonly Tick[], tick: Tick): { start: Tick; length: Tick } {
  let start = 0
  for (const length of groups) {
    if (tick < start + length) return { start, length }
    start += length
  }
  return { start, length: groups.at(-1) ?? TICKS_PER_BEAT }
}

function eventsIn(figure: EventFigure, meter: BarMeter, major: boolean): readonly FigureEvent[] {
  const compound = meter.compound
    ? ((meter.beats === 2 ? figure.inSix : undefined) ??
      (major ? figure.inCompoundOnMajor : undefined) ??
      figure.inCompound)
    : undefined
  return (
    compound ??
    (meter.beats === 3 ? figure.inThree : undefined) ??
    (major ? figure.onMajor : undefined) ??
    figure.events
  )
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
  meter: BarMeter,
): PerformanceNote[] {
  return eventsHeard(eventsIn(figure, meter, context.major), window).flatMap((event) => {
    const start = Math.max(event.start, window.from)
    const duration = Math.min(event.start + event.duration, window.to) - start
    const played = event.tones.flatMap((tone) =>
      tokenNotes(tone.token, context).map((sounded) => ({ ...sounded, finger: tone.finger })),
    )
    return played.map((p): PerformanceNote => {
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

function tuneBetween(tune: readonly StaffNote[], start: Tick, end: Tick): StaffNote[] {
  let low = 0
  let high = tune.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if ((tune[middle]?.startTick ?? end) < start) low = middle + 1
    else high = middle
  }
  const found: StaffNote[] = []
  for (let i = low; i < tune.length; i++) {
    const n = tune[i]
    if (!n || n.startTick >= end) break
    found.push(n)
  }
  return found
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

function playTune(
  figure: TuneFigure,
  tune: readonly StaffNote[],
  context: ChordContext,
  window: Window,
): PerformanceNote[] {
  const end = window.at + window.to - window.from
  return tuneBetween(tune, window.at, end).flatMap((n) => {
    const at = { startTick: n.startTick, durationTicks: n.durationTicks, chord: window.chord }
    const played: PerformanceNote = {
      midi: n.midi,
      spelled: n.spelled,
      hand: 'rh',
      velocity: VELOCITY.tune,
      ...at,
      ...(n.marks ? { marks: n.marks } : {}),
      ...(n.lyrics ? { lyrics: n.lyrics } : {}),
    }
    if (figure.use !== 'harmony' || n.durationTicks < TICKS_PER_BEAT) return [played]
    return [
      played,
      ...spellInChord(context, harmonyUnder(n.midi, context)).map(
        ({ midi: key, spelled }): PerformanceNote => ({
          midi: key,
          spelled,
          hand: 'rh',
          velocity: VELOCITY.harmony,
          ...at,
        }),
      ),
    ]
  })
}

const HANDS: readonly Hand[] = ['rh', 'lh']

const onThePiano = (key: Midi): Midi =>
  key < PIANO.from ? midi(key + 12) : key > PIANO.to ? midi(key - 12) : key

function playWritten(
  written: readonly HandNote[],
  hand: Hand,
  barStart: Tick,
  chordOf: (tick: Tick) => number | undefined,
  from: SpelledNote,
  to: SpelledNote,
): PerformanceNote[] {
  return transposeNotes(written, from, to).map((n): PerformanceNote => {
    const startTick = barStart + n.startTick
    const grace = n.marks?.grace
    const marks = grace
      ? {
          ...n.marks,
          grace: transposeNotes(grace, from, to).map((g) => ({ ...g, midi: onThePiano(g.midi) })),
        }
      : n.marks
    const chord = chordOf(startTick)
    return {
      ...(marks ? { marks } : {}),
      ...(marks?.slash || marks?.mute ? { silent: true } : {}),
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

interface RightHand {
  readonly notes: readonly PerformanceNote[]
  readonly longest: Tick
}

function lowestRightBetween(right: RightHand, start: Tick, end: Tick): number {
  let low = 0
  let high = right.notes.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if ((right.notes[middle]?.startTick ?? start) + right.longest <= start) low = middle + 1
    else high = middle
  }
  let lowest = Infinity
  for (let i = low; i < right.notes.length; i++) {
    const n = right.notes[i]
    if (!n || n.startTick >= end) break
    if (n.startTick + n.durationTicks > start) lowest = Math.min(lowest, n.midi)
  }
  return lowest
}

function keepUnder(notes: PerformanceNote[], left: ReadonlySet<PerformanceNote>) {
  const sorted = notes.filter((n) => n.hand === 'rh').sort((a, b) => a.startTick - b.startTick)
  const right = { notes: sorted, longest: Math.max(0, ...sorted.map((n) => n.durationTicks)) }
  notes.forEach((n, i) => {
    if (!left.has(n)) return
    const lowest = lowestRightBetween(right, n.startTick, n.startTick + n.durationTicks)
    let key: number = n.midi
    while (key > lowest) key -= 12
    if (key !== n.midi) notes[i] = { ...n, midi: midi(key) }
  })
}

function fingerFigures(notes: PerformanceNote[], figured: number) {
  if (figured === 0) return
  for (const hand of HANDS) {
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
  for (const hand of HANDS) {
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
  const barKeys = writtenKeys.map((own): Key | null =>
    own
      ? writtenKey(keyMovedTo(own, transposeNote(own.tonic, chart.key.tonic, options.tonic)))
      : null,
  )
  const staves = (options.staves ?? []).map(({ notes }) => {
    const moved = transposeNotes(notes, chart.key.tonic, options.tonic)
    return (
      options.unfold
        ? heldIntoEndings(unrolled(moved, chart, layout.bars))
        : moved.filter((n) => playsOnPass(n.marks, 1))
    ).sort((a, b) => a.startTick - b.startTick)
  })
  const tuneStaff = (options.staves ?? []).findIndex(({ extra }) => !extra)
  const melody = staves[tuneStaff]
  const tune = melody?.length ? melody : null
  const writtenSpans: PlacedSpan[] = [
    ...(chart.spans ?? []),
    ...(options.staves ?? []).flatMap(({ spans }, staff) =>
      (spans ?? []).map((span) => ({ ...span, hand: 'staff' as const, staff })),
    ),
  ]
  const writtenRests: PlacedRest[] = [
    ...(chart.rests ?? []),
    ...(options.staves ?? []).flatMap(({ rests }, staff) =>
      (rests ?? []).map((rest) => ({ ...rest, hand: 'staff' as const, staff })),
    ),
  ]
  const spans = options.unfold ? unrolledSpans(writtenSpans, chart, layout.bars) : writtenSpans
  const ossiaSpans = options.unfold
    ? unrolledSpans(chart.ossiaSpans ?? [], chart, layout.bars)
    : (chart.ossiaSpans ?? [])
  const rests = options.unfold ? unrolled(writtenRests, chart, layout.bars) : writtenRests
  const barMeters = layout.forced.map((force) => barMeterOf(force.meter))
  const chords: PerformedChord[] = []
  const notes: PerformanceNote[] = []
  const leftFigure = new Set<PerformanceNote>()
  const playsTune: boolean[] = []
  let previous: readonly Midi[] | null = null
  const basses = layout.chords.map(({ chord }) => {
    const { bass, root } = transposeChord(chord, chart.key.tonic, options.tonic)
    return pitchClassOf(bass ?? root)
  })
  const nextBasses = basses.map((_, index) => {
    const [here, next] = [layout.chords[index], layout.chords[index + 1]]
    return here && next?.startTick === here.startTick + here.durationTicks
      ? basses[index + 1]
      : undefined
  })

  layout.chords.forEach((placed, index) => {
    const chord = transposeChord(placed.chord, chart.key.tonic, options.tonic)
    const tones = spellChord(chord.root, chord.quality)
    const section = layout.bars[placed.bar]?.section ?? 0
    const context = chordContext(
      { root: chord.root, bass: chord.bass ?? chord.root, tones },
      previous,
      barKeys[placed.bar] ?? key,
      positionOf(options, index),
    )
    previous = context.voiced
    const { method, look } = placed.chord
    const pattern: EventPattern | TunePattern = patternFor(method, section, options, tune !== null)
    const rh = inBar(
      playable(options.rh ?? pattern.rh, tune !== null),
      layout.systemEnds.has(placed.bar),
    )
    const lh = options.lh ?? pattern.lh
    const written = layout.hands[placed.bar]
    playsTune.push(rh.kind === 'tune' && !written?.rh)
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

    const barMeter = barMeters[placed.bar] ?? barMeterOf(chart.meter)
    const meterTicks = barMeter.beats * TICKS_PER_BEAT
    const end = placed.startTick + placed.durationTicks
    const pickup = placed.bar === 0 && layout.pickup > 0
    const picksUp = placed.chord.beats < 2 || pickup
    let at = placed.startTick
    while (at < end) {
      const inBar = (placed.offsetInBar + at - placed.startTick) % meterTicks
      const group = barMeter.groups.length > 1 ? groupAt(barMeter.groups, inBar) : null
      const span = group ? group.length : meterTicks
      const into = group ? inBar - group.start : placed.offsetInBar % meterTicks
      const from = at === placed.startTick && picksUp ? into : 0
      const length = Math.min(span - (group ? into : from), end - at)
      const played: BarMeter = group ? { ...barMeter, beats: span / TICKS_PER_BEAT } : barMeter
      const window: Window = { from, to: from + length, at, chord: index, pickup }
      const ahead = at + length >= end ? nextBasses[index] : undefined
      const stretch = ahead === undefined ? context : { ...context, nextBass: ahead }
      if (!written?.rh) {
        if (rh.kind === 'events') notes.push(...playFigure(rh, stretch, 'rh', window, played))
        else if (tune) notes.push(...playTune(rh, tune, stretch, window))
      }
      if (!written?.lh) {
        const left = playFigure(lh, stretch, 'lh', window, played)
        for (const n of left) leftFigure.add(n)
        notes.push(...left)
      }
      at += length
    }
  })

  const figured = notes.length
  const chordStarts = layout.chords.map((placed) => placed.startTick)
  const chordOf = (tick: Tick) => chordAt(layout.chords, chordStarts, tick)
  layout.hands.forEach((written, bar) => {
    const barStart = layout.bars[bar]?.startTick ?? 0
    for (const hand of HANDS) {
      const played = written?.[hand]
      if (played)
        notes.push(...playWritten(played, hand, barStart, chordOf, chart.key.tonic, options.tonic))
    }
  })
  const ossia: PerformanceNote[] = []
  layout.ossia.forEach((written, bar) => {
    const barStart = layout.bars[bar]?.startTick ?? 0
    for (const hand of HANDS) {
      const played = written?.[hand]
      if (played)
        ossia.push(...playWritten(played, hand, barStart, chordOf, chart.key.tonic, options.tonic))
    }
  })
  staves.forEach((written, staff) => {
    const extra = options.staves?.[staff]?.extra
    for (const n of written) {
      const chord = chordOf(n.startTick)
      const silent =
        n.marks?.slash !== undefined ||
        n.marks?.mute === true ||
        (staff === tuneStaff && (!options.hearTune || (chord !== undefined && playsTune[chord])))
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
  tieNotes(notes, spans)
  const barStarts = layout.bars.map((bar) => bar.startTick)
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
      bar: sounding(barStarts, tick),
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
      ? unrolled(written, chart, layout.bars, (event) => event.kind === 'up' && event.startTick > 0)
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
      const own = options.keepSignature ? writtenKeys[index] : barKeys[index]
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
