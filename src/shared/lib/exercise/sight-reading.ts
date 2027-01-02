import type { Performance } from '@piano/music/arrangement'
import {
  diatonicChords,
  MIDDLE_C,
  midi,
  pitchClassOf,
  randomProgression,
  TICKS_PER_BEAT,
  type DiatonicChord,
  type Finger,
  type Hand,
  type Hands,
  type Key,
  type Midi,
} from '@piano/music'
import { scaleDegrees, type Played } from './line'
import { exercisePerformance, type LineNote } from './performance'

export const SIGHT_READING_LEVELS = [1, 2, 3, 4, 5] as const
export type SightReadingLevel = (typeof SIGHT_READING_LEVELS)[number]
export const SIGHT_READING_BEATS = [2, 3, 4] as const
export type SightReadingBeats = (typeof SIGHT_READING_BEATS)[number]
export const SIGHT_READING_BARS = [4, 8, 16] as const
export type SightReadingBars = (typeof SIGHT_READING_BARS)[number]

export const EAR_LEVELS = [1, 2, 3, 4] as const
export type EarLevel = (typeof EAR_LEVELS)[number]
export const EAR_BARS = [2, 4, 8] as const
export type EarBars = (typeof EAR_BARS)[number]

export interface SightReadingChoice {
  readonly level: SightReadingLevel
  readonly key: Key
  readonly beats: SightReadingBeats
  readonly bars: SightReadingBars | EarBars
  readonly hands: Hands
  readonly piece: number
}

interface Figure {
  readonly beats: readonly number[]
  readonly weight: number
}

interface LevelRules {
  readonly figures: readonly Figure[]
  readonly leap: number
  readonly compass: readonly [Midi, Midi] | 'five-finger'
  readonly left: readonly LeftHand[]
  readonly doubled: number
}

type LeftHand = 'held' | 'root-and-fifth' | 'broken' | 'bass-and-chord' | 'alberti' | 'triads'
type Random = () => number

const PHRASE = 4
const SCALE = 7
const LEFT_ROOTS = [midi(41), midi(52)] as const

const PLAIN: readonly Figure[] = [
  { beats: [1], weight: 5 },
  { beats: [2], weight: 2 },
]
const WITH_EIGHTHS: readonly Figure[] = [...PLAIN, { beats: [0.5, 0.5], weight: 3 }]
const WITH_DOTS: readonly Figure[] = [...WITH_EIGHTHS, { beats: [1.5, 0.5], weight: 2 }]
const WITH_RESTS: readonly Figure[] = [
  ...WITH_DOTS,
  { beats: [-0.5, 0.5], weight: 1 },
  { beats: [0.5, 1, 0.5], weight: 1 },
]
const WITH_SIXTEENTHS: readonly Figure[] = [
  ...WITH_RESTS,
  { beats: [0.25, 0.25, 0.25, 0.25], weight: 2 },
  { beats: [0.5, 0.25, 0.25], weight: 2 },
  { beats: [0.75, 0.25], weight: 1 },
]

const RULES: Readonly<Record<SightReadingLevel, LevelRules>> = {
  1: { figures: PLAIN, leap: 2, compass: 'five-finger', left: ['held'], doubled: 0 },
  2: { figures: WITH_EIGHTHS, leap: 2, compass: 'five-finger', left: ['held'], doubled: 0 },
  3: {
    figures: WITH_DOTS,
    leap: 4,
    compass: [midi(60), midi(76)],
    left: ['root-and-fifth', 'broken'],
    doubled: 0,
  },
  4: {
    figures: WITH_RESTS,
    leap: 5,
    compass: [midi(60), midi(79)],
    left: ['bass-and-chord', 'broken', 'root-and-fifth'],
    doubled: 0,
  },
  5: {
    figures: WITH_SIXTEENTHS,
    leap: 7,
    compass: [midi(60), midi(84)],
    left: ['alberti', 'triads', 'bass-and-chord'],
    doubled: 0.4,
  },
}

function seeded(seed: number): Random {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = Math.imul(state ^ (state >>> 15), state | 1)
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32
  }
}

function weighted<T>(options: readonly T[], weightOf: (option: T) => number, random: Random): T {
  let left = random() * options.reduce((sum, option) => sum + weightOf(option), 0)
  const picked = options.find((option) => (left -= weightOf(option)) < 0) ?? options.at(-1)
  if (picked === undefined) throw new RangeError('Nothing to choose from')
  return picked
}

const onDegree = (degree: number) => ((degree % SCALE) + SCALE) % SCALE
const inChord = (chord: DiatonicChord, degree: number) =>
  [0, 2, 4].includes(onDegree(degree - chord.degree))

function harmonyOf(key: Key, bars: number, random: Random): readonly DiatonicChord[] {
  const chords = diatonicChords(key, 'triads')
  const tonic = chords.find((chord) => chord.degree === 0)
  if (bars < PHRASE && tonic) return Array.from({ length: bars }, () => tonic)
  const line = Array.from({ length: bars / PHRASE }, (_, phrase) => {
    const closes = bars === PHRASE || phrase % 2 === 1
    return randomProgression(key, closes ? PHRASE : PHRASE + 1, random).slice(0, PHRASE)
  }).flat()
  return line.flatMap((numeral) => chords.find((chord) => chord.degree === numeral.degree) ?? [])
}

function barRhythm(
  rules: LevelRules,
  beats: number,
  place: 'inside' | 'half-close' | 'end',
  random: Random,
): readonly number[] {
  if (place === 'end') return [beats]
  const held = place === 'half-close' ? 2 : 0
  const rhythm: number[] = []
  let at = 0
  while (at < beats - held) {
    const fits = rules.figures.filter((figure) => {
      const length = figure.beats.reduce((sum, beat) => sum + Math.abs(beat), 0)
      return at + length <= beats - held && !(beats === 4 && length === 2 && at % 2 === 1)
    })
    const { beats: figure } = weighted(fits, (each) => each.weight, random)
    rhythm.push(...figure)
    at += figure.reduce((sum, beat) => sum + Math.abs(beat), 0)
  }
  return held > 0 ? [...rhythm, held] : rhythm
}

function rhythmOf(
  rules: LevelRules,
  { beats, bars }: SightReadingChoice,
  random: Random,
): readonly (readonly number[])[] {
  const rhythm: (readonly number[])[] = []
  for (let bar = 0; bar < bars; bar++) {
    const answered = rhythm[bar - PHRASE]
    const place = bar === bars - 1 ? 'end' : bar % PHRASE === PHRASE - 1 ? 'half-close' : 'inside'
    rhythm.push(
      answered && place === 'inside' && bar % PHRASE < 2
        ? answered
        : barRhythm(rules, beats, place, random),
    )
  }
  return rhythm
}

interface Onset {
  readonly bar: number
  readonly beat: number
  readonly length: number
}

const onsetsOf = (rhythm: readonly (readonly number[])[]): readonly Onset[] =>
  rhythm.flatMap((lengths, bar) => {
    let beat = 0
    return lengths.flatMap((length) => {
      const at = beat
      beat += Math.abs(length)
      return length > 0 ? [{ bar, beat: at, length }] : []
    })
  })

interface Melody {
  readonly onsets: readonly Onset[]
  readonly harmony: readonly DiatonicChord[]
  readonly degrees: readonly number[]
  readonly leap: number
  readonly singable: (line: readonly number[]) => boolean
}

const SUNG_SEMITONES: readonly (readonly number[])[] = [
  [0, 1],
  [1, 2],
  [3, 4],
  [5, 6],
  [6, 7],
  [8, 9],
  [10, 11],
  [12],
]

function melodyOf(
  { onsets, harmony, degrees, leap, singable }: Melody,
  random: Random,
): readonly number[] {
  const line: number[] = []
  const follows = (degree: number) => singable([...line, degree])
  const following = (options: readonly number[]) => {
    const sung = options.filter(follows)
    return sung.length > 0 ? sung : options
  }
  const nearest = (options: readonly number[], to: number) =>
    options.reduce((best, each) => (Math.abs(each - to) < Math.abs(best - to) ? each : best))
  onsets.forEach(({ bar, beat }, i) => {
    const chord = harmony[bar]
    if (!chord) throw new RangeError(`Bar ${bar + 1} has no chord`)
    const last = line[i - 1]
    const chordTones = degrees.filter((degree) => inChord(chord, degree))
    if (last === undefined) {
      const low = chordTones.slice(0, 3)
      line.push(weighted(low, () => 1, random))
      return
    }
    if (i === onsets.length - 1) {
      line.push(
        nearest(
          degrees.filter((degree) => onDegree(degree) === 0),
          last,
        ),
      )
      return
    }
    if (i === onsets.length - 2) {
      const leading = chordTones.filter(
        (degree) => [1, 6].includes(onDegree(degree)) && follows(degree),
      )
      line.push(nearest(leading.length > 0 ? leading : following(chordTones), last))
      return
    }
    const before = line[i - 2]
    const from = harmony[onsets[i - 1]?.bar ?? bar] ?? chord
    const passing = !inChord(from, last)
    const strong = Number.isInteger(beat) && beat % 2 === 0
    const reach = passing ? 1 : leap
    const options = degrees.filter((degree) => {
      const step = Math.abs(degree - last)
      if (step > reach || (passing && step === 0)) return false
      return (inChord(chord, degree) || (!strong && step === 1)) && follows(degree)
    })
    const goesOn = before === undefined ? 0 : Math.sign(last - before)
    line.push(
      options.length === 0
        ? nearest(following(chordTones), last)
        : weighted(
            options,
            (degree) => {
              const step = Math.abs(degree - last)
              if (step === 0) return before === last ? 0.1 : 1
              const size = step === 1 ? 6 : step === 2 ? 3 : 1
              return Math.sign(degree - last) === goesOn ? size * 1.6 : size
            },
            random,
          ),
    )
  })
  return line
}

function leftBar(
  style: LeftHand,
  beats: number,
  ends: boolean,
): readonly {
  readonly beat: number
  readonly length: number
  readonly tones: readonly number[]
}[] {
  const each = (length: number, tonesAt: (at: number) => readonly number[]) =>
    Array.from({ length: beats / length }, (_, at) => ({
      beat: at * length,
      length,
      tones: tonesAt(at),
    }))
  if (style === 'held') return each(beats, () => [0])
  if (ends) return each(beats, () => (style === 'triads' ? [0, 2, 4] : [0, 4]))
  switch (style) {
    case 'root-and-fifth':
      return beats === 4 ? each(2, (at) => [at * 4]) : each(beats, () => [0])
    case 'broken':
      return each(1, (at) => [[0, 2, 4, 2][at] ?? 0])
    case 'bass-and-chord':
      return each(1, (at) => (at % (beats === 3 ? 3 : 2) === 0 ? [0] : [2, 4]))
    case 'alberti':
      return each(0.5, (at) => [[0, 4, 2, 4][at % 4] ?? 0])
    case 'triads':
      return beats === 4 ? each(2, () => [0, 2, 4]) : each(beats, () => [0, 2, 4])
  }
}

const RH_FINGERS: readonly Finger[] = [1, 2, 3, 4, 5]
const LH_FINGERS: readonly Finger[] = [5, 4, 3, 2, 1]

export function sightReading(choice: SightReadingChoice): Performance {
  const { level, key, beats, bars, hands } = choice
  const rules = RULES[level]
  const random = seeded(choice.piece * 8 + level)
  const harmony = harmonyOf(key, bars, random)
  const { compass } = rules
  const tonic = MIDDLE_C + pitchClassOf(key.tonic)
  const pitches = (kind: string) => scaleDegrees(key.tonic, kind, midi(tonic))
  const natural = pitches(key.minor ? 'natural' : 'major')
  const raised = pitches(key.minor ? 'melodic' : 'major')
  const leadsHome = (bar: number) => [4, 6].includes(harmony[bar]?.degree ?? 0)
  const pitch = (degree: number, bar: number, beside: readonly number[] = []): Played => {
    const sixth = onDegree(degree) === 5 && beside.some((each) => onDegree(each) === 6)
    const leading = onDegree(degree) === 6 || sixth
    return leading && leadsHome(bar) ? raised(degree) : natural(degree)
  }
  const within = ([low, high]: readonly [Midi, Midi]) =>
    Array.from({ length: 6 * SCALE }, (_, i) => i - 3 * SCALE).filter(
      (degree) => natural(degree).midi >= low && natural(degree).midi <= high,
    )
  const lower = pitchClassOf(key.tonic) >= 7 ? 2 * SCALE : SCALE
  const below = compass === 'five-finger' ? lower : 2 * SCALE
  const position = [0, 1, 2, 3, 4]
  const sings = (bar: number): Hand => {
    if (hands !== 'both') return hands
    return level === 1 && Math.floor(bar / 2) % 2 === 1 ? 'lh' : 'rh'
  }
  const onsets = onsetsOf(rhythmOf(rules, choice, random))
  const sungAt = (line: readonly number[], i: number, shift = 0): Played => {
    const beside = [line[i - 1], line[i + 1]].flatMap((each) => each ?? [])
    return pitch((line[i] ?? 0) - shift, onsets[i]?.bar ?? 0, beside)
  }
  const singable = (line: readonly number[]) => {
    const i = line.length - 1
    const steps = Math.abs((line[i] ?? 0) - (line[i - 1] ?? 0))
    const semitones = Math.abs(sungAt(line, i).midi - sungAt(line, i - 1).midi)
    return SUNG_SEMITONES[steps]?.includes(semitones) ?? false
  }
  const line = melodyOf(
    {
      onsets,
      harmony,
      degrees: compass === 'five-finger' ? position : within(compass),
      leap: rules.leap,
      singable,
    },
    random,
  )
  const placed = (bar: number, beat: number, length: number) => ({
    startTick: Math.round((bar * beats + beat) * TICKS_PER_BEAT),
    durationTicks: Math.round(length * TICKS_PER_BEAT),
  })
  const opened = new Set<Hand>()
  const melody = onsets.flatMap(({ bar, beat, length }, i): LineNote[] => {
    const degree = line[i] ?? 0
    const hand = sings(bar)
    const shift = hand === 'lh' ? below : 0
    const opens = compass === 'five-finger' && !opened.has(hand)
    opened.add(hand)
    const finger = opens ? (hand === 'rh' ? RH_FINGERS : LH_FINGERS)[degree] : undefined
    const chord = harmony[bar]
    const third = degree - 2
    const doubles =
      hand === 'rh' &&
      length >= 1 &&
      chord !== undefined &&
      inChord(chord, degree) &&
      inChord(chord, third) &&
      natural(third).midi >= MIDDLE_C &&
      random() < rules.doubled
    const at = { hand, ...placed(bar, beat, length) }
    return [
      ...(doubles ? [{ ...pitch(third, bar), ...at }] : []),
      { ...sungAt(line, i, shift), ...at, ...(finger ? { finger } : {}) },
    ]
  })
  const style = weighted(rules.left, () => 1, random)
  const accompanies = hands === 'both' && level > 1
  const left = accompanies
    ? harmony.flatMap((chord, bar): LineNote[] => {
        const roots =
          compass === 'five-finger'
            ? position.filter((degree) => inChord(chord, degree)).map((degree) => degree - below)
            : within(LEFT_ROOTS)
        const root =
          roots.find((degree) => onDegree(degree) === chord.degree) ?? roots.at(0) ?? -below
        return leftBar(style, beats, bar === bars - 1).flatMap(({ beat, length, tones }) =>
          tones.map((tone) => {
            const finger =
              compass === 'five-finger' && bar === 0 ? LH_FINGERS[root + below] : undefined
            return {
              ...pitch(root + tone, bar),
              hand: 'lh' as const,
              ...placed(bar, beat, length),
              ...(finger ? { finger } : {}),
            }
          }),
        )
      })
    : []
  return exercisePerformance({
    key,
    notes: [...melody, ...left],
    harmony: harmony.map((chord, bar) => ({
      chord: { root: chord.root, quality: chord.quality },
      startTick: bar * beats * TICKS_PER_BEAT,
    })),
    beats,
  })
}
