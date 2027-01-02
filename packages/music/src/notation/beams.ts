import type { AccidentalRule, CourtesyRule, QuarterToneSigns } from './accidentals'
import {
  barTicks,
  beatIsDotted,
  beatsPerBar,
  eighthTicks,
  groupTicks,
  meterBeats,
  TICKS_PER_BEAT,
  timeSignature,
  type BarMarks,
  type Meter,
  type NoteVoice,
  type StemSide,
  type Tick,
  type TimeSignature,
} from '@piano/music'
import { barStartOf, beatAt, beatsOf, meterOfTime, type PlacedBar } from './beats'
import type { ScoreEvent, StaffId } from './types'

export const BEAM_GROUPINGS = ['timeSignature', 'beat'] as const
export type BeamGrouping = (typeof BEAM_GROUPINGS)[number]
export const BEAM_RESTS = ['break', 'over', 'stemlets'] as const
export type BeamRests = (typeof BEAM_RESTS)[number]
export const TUPLET_NUMBERS = ['number', 'ratio', 'none'] as const
export type TupletNumber = (typeof TUPLET_NUMBERS)[number]
export const TUPLET_BRACKETS = ['auto', 'always', 'never'] as const
export type TupletBracket = (typeof TUPLET_BRACKETS)[number]

export const LYRICS_PLACES = ['below', 'above'] as const
export type LyricsPlace = (typeof LYRICS_PLACES)[number]
export type VoicePlaces = Readonly<Partial<Record<NoteVoice, LyricsPlace>>>
export type LyricsPlaces = Readonly<Partial<Record<StaffId, VoicePlaces>>>

export const VERSE_NUMBERS = ['start', 'system', 'never'] as const
export type VerseNumbers = (typeof VERSE_NUMBERS)[number]

export const PEDAL_LOOKS = ['signs', 'line', 'dashed'] as const
export type PedalLook = (typeof PEDAL_LOOKS)[number]

export interface NotationStyle {
  readonly beams: BeamGrouping
  readonly beamRests: BeamRests
  readonly tupletNumber: TupletNumber
  readonly tupletBracket: TupletBracket
  readonly accidentals: AccidentalRule
  readonly courtesy: CourtesyRule
  readonly quarterTones: QuarterToneSigns
  readonly lyricsPlace: LyricsPlace
  readonly lyricsPlaces?: LyricsPlaces
  readonly verseNumbers: VerseNumbers
  readonly pedalLook: PedalLook
  readonly translations: readonly number[]
  readonly stemThickness: number
  readonly beamSlant: BeamSlant
  readonly tieThickness: number
  readonly slurThickness: number
  readonly slurCurvature: SlurCurvature
  readonly graceScale: number
  readonly ledgerThickness: number
  readonly ledgerLength: number
  readonly articulationDistance: number
  readonly dynamicsDistance: number
  readonly hairpinThickness: number
  readonly hairpinOpening: number
  readonly chordDistance: number
  readonly chordAlign: ChordAlign
  readonly lyricsDistance: number
  readonly verseGap: number
  readonly extenderThickness: number
  readonly wordGap: number
  readonly fingeringSize: number
  readonly multiRestStyle: MultiRestStyle
  readonly keyCancellation: KeyCancellation
  readonly barlineThickness: number
  readonly endingLineThickness: number
  readonly durationSpacing: number
  readonly staffLineThickness: number
  readonly bracketThickness: number
  readonly staffScales?: Readonly<Partial<Record<StaffId, number>>>
  readonly staffSpaces?: Readonly<Partial<Record<StaffId, number>>>
}

export const CHORD_ALIGNS = ['left', 'center', 'right'] as const
export type ChordAlign = (typeof CHORD_ALIGNS)[number]
export const BEAM_SLANTS = ['slanted', 'flat'] as const
export type BeamSlant = (typeof BEAM_SLANTS)[number]
export const SLUR_CURVATURES = ['curved', 'flat'] as const
export type SlurCurvature = (typeof SLUR_CURVATURES)[number]

export const ENGRAVING_RANGE = {
  stemThickness: { min: 0.06, max: 0.24, step: 0.02, standard: 0.12 },
  tieThickness: { min: 0.1, max: 0.5, step: 0.05, standard: 0.25 },
  slurThickness: { min: 0.1, max: 0.5, step: 0.05, standard: 0.2 },
  graceScale: { min: 50, max: 100, step: 5, standard: 75 },
  ledgerThickness: { min: 0.06, max: 0.24, step: 0.01, standard: 0.15 },
  ledgerLength: { min: 0.1, max: 0.5, step: 0.01, standard: 0.27 },
  articulationDistance: { min: 0, max: 2, step: 0.25, standard: 0.5 },
  dynamicsDistance: { min: 0.5, max: 8, step: 0.5, standard: 3 },
  hairpinThickness: { min: 0.05, max: 0.4, step: 0.01, standard: 0.17 },
  hairpinOpening: { min: 0.5, max: 4, step: 0.25, standard: 1.5 },
  chordDistance: { min: 0.25, max: 8, step: 0.25, standard: 0.5 },
  lyricsDistance: { min: 0, max: 4, step: 0.25, standard: 1 },
  verseGap: { min: 100, max: 300, step: 10, standard: 100 },
  extenderThickness: { min: 0.05, max: 0.25, step: 0.01, standard: 0.13 },
  wordGap: { min: 0, max: 3, step: 0.1, standard: 0.6 },
  fingeringSize: { min: 25, max: 100, step: 5, standard: 75 },
  barlineThickness: { min: 0.08, max: 0.4, step: 0.01, standard: 0.15 },
  endingLineThickness: { min: 0.05, max: 0.5, step: 0.01, standard: 0.08 },
  durationSpacing: { min: 20, max: 90, step: 5, standard: 50 },
  staffLineThickness: { min: 0.05, max: 0.15, step: 0.01, standard: 0.13 },
  bracketThickness: { min: 0.25, max: 1, step: 0.05, standard: 0.5 },
} as const
export const PERCENT_MEASURES: readonly EngravingMeasure[] = [
  'graceScale',
  'verseGap',
  'fingeringSize',
  'durationSpacing',
]
export type EngravingMeasure = keyof typeof ENGRAVING_RANGE
export const ENGRAVING_MEASURES = [
  'stemThickness',
  'tieThickness',
  'slurThickness',
  'graceScale',
  'ledgerThickness',
  'ledgerLength',
  'articulationDistance',
  'dynamicsDistance',
  'hairpinThickness',
  'hairpinOpening',
  'chordDistance',
  'lyricsDistance',
  'verseGap',
  'extenderThickness',
  'wordGap',
  'fingeringSize',
  'barlineThickness',
  'endingLineThickness',
  'durationSpacing',
  'staffLineThickness',
  'bracketThickness',
] satisfies readonly EngravingMeasure[]
export const KEY_CANCELLATIONS = ['toOpen', 'always', 'never'] as const
export type KeyCancellation = (typeof KEY_CANCELLATIONS)[number]
export const MULTI_REST_STYLES = ['hBar', 'symbols'] as const
export type MultiRestStyle = (typeof MULTI_REST_STYLES)[number]

export const NOTATION_STYLE: NotationStyle = {
  beams: 'timeSignature',
  beamRests: 'break',
  tupletNumber: 'number',
  tupletBracket: 'auto',
  accidentals: 'common',
  courtesy: 'show',
  quarterTones: 'stein',
  lyricsPlace: 'below',
  verseNumbers: 'start',
  pedalLook: 'signs',
  translations: [],
  stemThickness: ENGRAVING_RANGE.stemThickness.standard,
  beamSlant: 'slanted',
  tieThickness: ENGRAVING_RANGE.tieThickness.standard,
  slurThickness: ENGRAVING_RANGE.slurThickness.standard,
  slurCurvature: 'curved',
  graceScale: ENGRAVING_RANGE.graceScale.standard,
  ledgerThickness: ENGRAVING_RANGE.ledgerThickness.standard,
  ledgerLength: ENGRAVING_RANGE.ledgerLength.standard,
  articulationDistance: ENGRAVING_RANGE.articulationDistance.standard,
  dynamicsDistance: ENGRAVING_RANGE.dynamicsDistance.standard,
  hairpinThickness: ENGRAVING_RANGE.hairpinThickness.standard,
  hairpinOpening: ENGRAVING_RANGE.hairpinOpening.standard,
  chordDistance: ENGRAVING_RANGE.chordDistance.standard,
  chordAlign: 'left',
  lyricsDistance: ENGRAVING_RANGE.lyricsDistance.standard,
  verseGap: ENGRAVING_RANGE.verseGap.standard,
  extenderThickness: ENGRAVING_RANGE.extenderThickness.standard,
  wordGap: ENGRAVING_RANGE.wordGap.standard,
  fingeringSize: ENGRAVING_RANGE.fingeringSize.standard,
  multiRestStyle: 'hBar',
  keyCancellation: 'toOpen',
  barlineThickness: ENGRAVING_RANGE.barlineThickness.standard,
  endingLineThickness: ENGRAVING_RANGE.endingLineThickness.standard,
  durationSpacing: ENGRAVING_RANGE.durationSpacing.standard,
  staffLineThickness: ENGRAVING_RANGE.staffLineThickness.standard,
  bracketThickness: ENGRAVING_RANGE.bracketThickness.standard,
}

interface BeamPlan {
  readonly beams: readonly (readonly number[])[]
  readonly tuplets: readonly (readonly number[])[]
}

function beamGroups(time: TimeSignature, meter: Meter, grouping: BeamGrouping): Tick[] {
  const own = meterOfTime(time)
  if (!own || beatIsDotted(meter) !== beatIsDotted(own)) return [TICKS_PER_BEAT]
  if (grouping === 'beat')
    return time.unit === 4 ? [TICKS_PER_BEAT] : meterBeats(own, time.grouping)
  if (time.grouping) return time.grouping.map((each) => (each * 8 * eighthTicks(own)) / time.unit)
  if (time.unit !== 4 || time.parts) return meterBeats(own)
  if (time.count === 4) return [2 * TICKS_PER_BEAT]
  if (time.count === 3) return [3 * TICKS_PER_BEAT]
  return time.count <= 2 ? [TICKS_PER_BEAT] : groupTicks(own)
}

function groupAt(groups: readonly Tick[], tick: Tick): number {
  let start = 0
  let at = 0
  for (;;) {
    const length = groups[Math.min(at, groups.length - 1)] ?? TICKS_PER_BEAT
    if (tick < start + length) return at
    start += length
    at += 1
  }
}

function runsBy(indices: readonly number[], key: (index: number) => number): number[][] {
  const runs: number[][] = []
  let run: number[] = []
  let last: number | undefined
  for (const index of indices) {
    const at = key(index)
    if (run.length > 0 && (at !== last || index !== (run.at(-1) ?? -2) + 1)) {
      runs.push(run)
      run = []
    }
    run.push(index)
    last = at
  }
  if (run.length > 0) runs.push(run)
  return runs
}

function partedAt(run: readonly number[], starts: (index: number) => boolean): number[][] {
  return run.reduce<number[][]>((parts, index) => {
    const last = parts.at(-1)
    if (!last || starts(index)) parts.push([index])
    else last.push(index)
    return parts
  }, [])
}

export function beamPlan(
  events: readonly ScoreEvent[],
  bar: PlacedBar & Pick<BarMarks, 'midBarlines'>,
  meter: Meter,
  grouping: BeamGrouping = 'timeSignature',
  rests: BeamRests = 'break',
  breaksAt: readonly Tick[] = [],
): BeamPlan {
  const barStart = barStartOf(bar)
  const { pulses } = beatsOf(bar, meter)
  const at = (index: number) => (events[index]?.tick ?? 0) - barStart
  const pulseOf = (index: number) => beatAt(pulses, at(index))?.index ?? pulses.length
  const beamable = (event: ScoreEvent | undefined) =>
    event?.kind === 'notes' && event.duration.value >= 8 && event.marks?.beam !== 'break'
  const isNote = (index: number) => events[index]?.kind === 'notes'
  const underBeam = (event: ScoreEvent | undefined) =>
    beamable(event) ||
    (rests !== 'break' && event?.kind === 'rest' && !event.hidden && event.duration.value >= 8)
  const trimmed = (run: readonly number[]): number[] => {
    const first = run.findIndex(isNote)
    const last = run.findLastIndex(isNote)
    return first < 0 ? [] : run.slice(first, last + 1)
  }
  const joined = (index: number): boolean => {
    const event = events[index]
    if (event?.kind !== 'notes') return false
    return (
      event.marks?.beam === 'join' || (event.notes.some((n) => n.continues) && joined(index - 1))
    )
  }
  const indices = events.map((_, index) => index)

  const tuplets = runsBy(
    indices.filter((index) => events[index]?.tupletAt !== undefined),
    (index) => events[index]?.tupletAt ?? 0,
  )
  const tupletBeams = tuplets.flatMap((tuplet) =>
    runsBy(
      tuplet.filter((index) => beamable(events[index])),
      () => 0,
    ),
  )

  const groups = beamGroups(bar.time, meter, grouping)
  const plain = indices.filter(
    (index) => underBeam(events[index]) && events[index]?.tupletAt === undefined,
  )
  const beams = runsBy(plain, (index) => groupAt(groups, Math.max(0, at(index))))
    .flatMap((run) =>
      run.some((index) => (events[index]?.duration.value ?? 0) > 8) ? runsBy(run, pulseOf) : [run],
    )
    .map(trimmed)
    .reduce<number[][]>((merged, run) => {
      const last = merged.at(-1)
      const first = run[0] ?? -1
      if (last && joined(first) && (last.at(-1) ?? -2) + 1 === first) last.push(...run)
      else merged.push([...run])
      return merged
    }, [])
  const order = (a: readonly number[], b: readonly number[]) => (a[0] ?? 0) - (b[0] ?? 0)
  const afterBarline = (index: number) =>
    bar.midBarlines?.some((line) => bar.startTick + line.at === events[index]?.tick) ?? false
  const atBreak = (index: number) => breaksAt.some((tick) => tick === events[index]?.tick)
  const startsBeam = (index: number) => {
    const event = events[index]
    return (
      afterBarline(index) ||
      atBreak(index) ||
      (event?.kind === 'notes' && event.marks?.beam === 'start')
    )
  }
  return {
    beams: [...beams, ...tupletBeams]
      .flatMap((run) => partedAt(run, startsBeam))
      .filter((beam) => beam.length > 1)
      .sort(order),
    tuplets: tuplets.flatMap((run) => partedAt(run, afterBarline)),
  }
}

interface BeamPlace {
  readonly group: number
  readonly pulse: number
}

export function beamPlaceAt(
  meter: Meter,
  tick: Tick,
  grouping: BeamGrouping = 'timeSignature',
  beats?: readonly number[],
): BeamPlace {
  const time = timeSignature(beatsPerBar(meter), meter, beats)
  const { pulses } = beatsOf({ time, ticks: barTicks(meter) }, meter)
  return {
    group: groupAt(beamGroups(time, meter, grouping), tick),
    pulse: beatAt(pulses, tick)?.index ?? pulses.length,
  }
}

export function beamedStems(
  events: readonly ScoreEvent[],
  beams: readonly (readonly number[])[],
): readonly ScoreEvent[] {
  const sides = new Map<number, StemSide>()
  for (const beam of beams) {
    const notes = beam.flatMap((index) => {
      const event = events[index]
      return event?.kind === 'notes' ? [{ index, event }] : []
    })
    if (notes.some(({ event }) => event.marks?.beamCentred)) {
      const pitches = notes.flatMap(({ event }) => event.notes.map((n) => n.midi))
      const middle = (Math.min(...pitches) + Math.max(...pitches)) / 2
      for (const { index, event } of notes) {
        const lowest = Math.min(...event.notes.map((n) => n.midi))
        sides.set(index, lowest > middle ? 'down' : 'up')
      }
      continue
    }
    const first = beam
      .map((index) => events[index])
      .find((event) => event?.kind === 'notes' && event.marks?.stem)
    const side = first?.kind === 'notes' ? first.marks?.stem : undefined
    if (side) for (const index of beam) sides.set(index, side)
  }
  return events.map((event, index) => {
    const stem = sides.get(index)
    return stem && event.kind === 'notes' ? { ...event, marks: { ...event.marks, stem } } : event
  })
}
