import {
  beatIsDotted,
  beatUnit,
  PIECE_TEMPO,
  tempoHeldAt,
  tempoLookOf,
  tempoMovedTo,
  tempoTermOf,
  unitLength,
  type Meter,
  type NoteMarks,
  type TempoChange,
  type TempoFlags,
  type TempoLook,
  type TempoUnit,
  type TempoWord,
  type Tick,
} from '@piano/music'
import { hundredths } from '../hundredths'

interface Speed {
  readonly tempo: number
  readonly to?: number
  readonly unit?: TempoUnit
}

export interface WrittenTempo extends Speed {
  readonly word?: TempoWord
  readonly text?: string
  readonly sounds?: number
  readonly flags: TempoFlags
}

export interface PlacedTempo extends WrittenTempo {
  readonly bar: number
  readonly tick: Tick
}

interface MarkedTick {
  readonly tick: Tick
  readonly marks: NoteMarks
}

interface TempoBars {
  readonly meterIn: (bar: number) => Meter
  readonly starts: readonly Tick[]
  readonly leave: () => void
}

interface OpeningTempo {
  readonly tempo?: number
  readonly tempoTo?: number
  readonly tempoUnit?: TempoUnit
  readonly tempoText?: string
  readonly tempoLook?: TempoLook
}

export const unitQuarters = (unit: TempoUnit) => 4 * unitLength(unit)
const quartersOf = ({ tempo, unit = '4' }: Speed) => tempo * unitQuarters(unit)

function flagsTogether(one: TempoFlags, other: TempoFlags): TempoFlags {
  const both = [one, other]
  const markShown = both.some(({ hidden, wordOnly }) => !hidden && !wordOnly)
  return {
    ...(both.some(({ approx }) => approx) ? { approx: true } : {}),
    ...(both.some(({ bracketed }) => bracketed) ? { bracketed: true } : {}),
    ...(markShown
      ? {}
      : both.some(({ wordOnly }) => wordOnly)
        ? { wordOnly: true }
        : { hidden: true }),
  }
}

function together(first: PlacedTempo, other: PlacedTempo): PlacedTempo {
  const { tempo, to, unit } = first.unit ? first : other
  const { word, text } = (first.word ?? first.text) ? first : other
  return {
    bar: first.bar,
    tick: first.tick,
    tempo,
    ...(to === undefined ? {} : { to }),
    ...(unit ? { unit } : {}),
    ...(word ? { word } : {}),
    ...(text ? { text } : {}),
    flags: flagsTogether(first.flags, other.flags),
  }
}

const atOnePlace = (one: PlacedTempo, other: PlacedTempo) =>
  one.bar === other.bar && one.tick === other.tick

function oneAtEachPlace(tempos: readonly PlacedTempo[]): PlacedTempo[] {
  const kept: PlacedTempo[] = []
  for (const read of tempos.toSorted((a, b) => a.tick - b.tick || a.bar - b.bar)) {
    const at = kept.findIndex(
      (each) => atOnePlace(each, read) && quartersOf(each) === quartersOf(read),
    )
    const same = kept[at]
    if (same) kept[at] = together(same, read)
    else kept.push(read)
  }
  return kept
}

const bendsTempo = ({ expression, tempoEquation }: NoteMarks) =>
  tempoEquation !== undefined ||
  tempoMovedTo(expression) !== undefined ||
  tempoHeldAt(expression) !== undefined

const restoresTempo = ({ expression }: NoteMarks) =>
  expression === 'a-tempo' || expression === 'tempo-i' || expression === 'tempo-primo'

export const movesTempo = (marks: NoteMarks): boolean => bendsTempo(marks) || restoresTempo(marks)

function isBent(marked: readonly MarkedTick[], from: Tick, to: Tick): boolean {
  const last = marked
    .filter(
      ({ tick, marks }) =>
        tick >= from && (bendsTempo(marks) ? tick < to : tick <= to && restoresTempo(marks)),
    )
    .toSorted((a, b) => a.tick - b.tick)
    .at(-1)
  return last !== undefined && bendsTempo(last.marks)
}

const beatOf = (meter: Meter): TempoUnit => (beatIsDotted(meter) ? '4.' : '4')

const inBeats = (mark: number, unit: TempoUnit | undefined, meter: Meter) =>
  hundredths((mark * unitQuarters(unit ?? '4')) / unitQuarters(beatOf(meter)))

const withoutApprox = ({ approx: _, ...flags }: TempoFlags): TempoFlags => flags

function openingTempoOf(
  { tempo, sounds, to, unit, text, flags }: PlacedTempo,
  meter: Meter,
): OpeningTempo {
  const look = tempoLookOf(flags) ?? tempoLookOf(withoutApprox(flags))
  return {
    tempo: inBeats(sounds ?? tempo, unit, meter),
    ...(to === undefined ? {} : { tempoTo: inBeats(to, unit, meter) }),
    ...(unit && unit !== beatOf(meter) ? { tempoUnit: unit } : {}),
    ...(text ? { tempoText: text } : {}),
    ...(look === 'mark' || look === null ? {} : { tempoLook: look }),
  }
}

const unprintedOpening = ({ tempo, unit }: PlacedTempo): PlacedTempo => ({
  bar: 0,
  tick: 0,
  tempo: tempo * unitQuarters(unit ?? '4'),
  flags: { hidden: true },
})

function changeOf(read: PlacedTempo, at: Tick, meter: Meter): TempoChange {
  const { tempo, to, unit, text, word } = read
  return {
    tempo: unit ? tempo : Math.round(inBeats(tempo, undefined, meter)),
    ...(to === undefined ? {} : { to: Math.round(to) }),
    ...(at > 0 ? { at } : {}),
    ...(unit && unit !== beatUnit(meter) ? { unit } : {}),
    ...(text && !(word && tempoTermOf(word)?.text === text) ? { text } : {}),
    ...(word ? { word } : {}),
    ...read.flags,
  }
}

export function readTempos(
  tempos: readonly PlacedTempo[],
  marked: readonly MarkedTick[],
  { meterIn, starts, leave }: TempoBars,
): { readonly opening: OpeningTempo; readonly changes: ReadonlyMap<number, TempoChange[]> } {
  const changes = new Map<number, TempoChange[]>()
  const placed = oneAtEachPlace(tempos)
  const [first] = placed
  if (!first) return { opening: {}, changes }
  const opening = first.tick === 0 ? first : unprintedOpening(first)
  let current = opening
  for (const read of placed) {
    if (read === opening) continue
    const says = !read.flags.hidden || read.text !== undefined
    const moves = quartersOf(read) !== quartersOf(current)
    if (!says && !moves && !isBent(marked, current.tick, read.tick)) continue
    if (current !== opening && atOnePlace(read, current)) continue
    current = read
    const change = changeOf(read, read.tick - (starts[read.bar] ?? 0), meterIn(read.bar))
    if (change.tempo < PIECE_TEMPO.min || change.tempo > PIECE_TEMPO.max) leave()
    else changes.set(read.bar, [...(changes.get(read.bar) ?? []), change])
  }
  return { opening: openingTempoOf(opening, meterIn(0)), changes }
}
