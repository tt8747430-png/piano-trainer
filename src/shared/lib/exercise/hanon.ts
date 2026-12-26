import type { Performance } from '@/shared/lib/arrangement'
import {
  MIDDLE_C,
  midi,
  pitchClassOf,
  TICKS_PER_BEAT,
  type Finger,
  type Midi,
  type SpelledNote,
} from '@/shared/lib/music'
import {
  fingered,
  inBeats,
  inEighths,
  leftHandBelow,
  scaleDegrees,
  tonicChord,
  type Played,
} from './line'
import { exercisePerformance } from './performance'

export const HANON_NUMBERS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
] as const
export type HanonNumber = (typeof HANON_NUMBERS)[number]

export const HANON_RHYTHMS = ['even', 'dotted', 'reverse'] as const
export type HanonRhythm = (typeof HANON_RHYTHMS)[number]
const RHYTHM_LENGTHS: Readonly<Record<HanonRhythm, readonly number[]>> = {
  even: [0.5],
  dotted: [0.75, 0.25],
  reverse: [0.25, 0.75],
}

const HANON_BEATS = 2
const HANON_BAR = HANON_BEATS * TICKS_PER_BEAT

interface HanonRun {
  readonly from: number
  readonly times: number
  readonly steps: readonly number[]
  readonly rh: string
  readonly lh: string
}

interface HanonHeld {
  readonly degrees: readonly number[]
  readonly fingers: string
}

export interface HanonFigure {
  readonly runs: readonly HanonRun[]
  readonly end?: Readonly<Record<'rh' | 'lh', HanonHeld>>
}

const HOME: Readonly<Record<'rh' | 'lh', HanonHeld>> = {
  rh: { degrees: [0], fingers: '1' },
  lh: { degrees: [0], fingers: '5' },
}

const toFingers = (digits: string): Finger[] =>
  [...digits].map((digit) => {
    const n = Number(digit)
    if (n === 1 || n === 2 || n === 3 || n === 4 || n === 5) return n
    throw new RangeError(`${digit} is not a finger`)
  })

const figureStarts = ({ from, times }: HanonRun): number[] =>
  Array.from({ length: Math.abs(times) }, (_, i) => from + i * Math.sign(times))

function spanOctaves(hanon: HanonFigure): number {
  const top = Math.max(
    ...hanon.runs.flatMap((each) =>
      figureStarts(each).flatMap((start) => each.steps.map((step) => start + step)),
    ),
  )
  return Math.ceil((top + 1) / 7)
}

const TRITONE = 6

function nearestToMiddleC(root: SpelledNote): Midi {
  const above = pitchClassOf(root)
  return midi(MIDDLE_C + (above > TRITONE ? above - 12 : above))
}

export function hanon(choice: {
  readonly root: SpelledNote
  readonly figure: HanonFigure
  readonly rhythm?: HanonRhythm
}): Performance {
  const exercise = choice.figure
  const octaves = spanOctaves(exercise)
  const tonic = nearestToMiddleC(choice.root)
  const end = exercise.end ?? HOME
  const placeOf = (side: 'rh' | 'lh') =>
    scaleDegrees(choice.root, 'major', side === 'rh' ? tonic : midi(tonic - leftHandBelow(octaves)))
  const figures = (side: 'rh' | 'lh'): Played[] => {
    const place = placeOf(side)
    return exercise.runs.flatMap((each) => {
      const fingers = toFingers(each[side])
      return figureStarts(each).flatMap((start) =>
        fingered(
          each.steps.map((step) => place(start + step)),
          fingers,
        ),
      )
    })
  }
  const home = (side: 'rh' | 'lh'): Played[] =>
    fingered(end[side].degrees.map(placeOf(side)), toFingers(end[side].fingers))
  const body = inEighths(
    { rh: figures('rh'), lh: figures('lh') },
    0,
    RHYTHM_LENGTHS[choice.rhythm ?? 'even'],
    HANON_BAR,
  )
  const endTick = Math.max(...body.map((n) => n.startTick + n.durationTicks))
  return exercisePerformance({
    key: { tonic: choice.root, minor: false },
    notes: [
      ...body,
      ...inBeats({ rh: [home('rh')], lh: [home('lh')] }, HANON_BAR, endTick, HANON_BAR),
    ],
    beats: HANON_BEATS,
    harmony: [{ chord: tonicChord(choice.root, 'major'), startTick: 0 }],
  })
}
