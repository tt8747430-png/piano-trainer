import type { Performance } from '@/shared/lib/arrangement'
import {
  INTERVALS,
  MIDDLE_C,
  midi,
  pitchClassOf,
  scaleChordAt,
  spellAbove,
  tonicSpelling,
  type Chord,
  type Hand,
  type IntervalName,
  type Key,
  type SpelledNote,
  type Tone,
} from '@/shared/lib/music'
import {
  inBeats,
  inEighths,
  leftHandBelow,
  range,
  scaleDegrees,
  shell,
  toneDegrees,
  tonicKey,
  upAndBack,
  type Played,
} from './line'
import { exercisePerformance, type LineNote } from './performance'
import { BAR, HALF, QUARTER } from './time'

const tonesOf = (root: SpelledNote, names: readonly IntervalName[]): Tone[] =>
  names.map((name) => {
    const interval = INTERVALS[name]
    const note = spellAbove(root, interval)
    return {
      note,
      pitchClass: pitchClassOf(note),
      semitones: interval.semitones,
      role: 'root',
      degree: interval.degree,
    }
  })

const SIXTH_DIMINISHED: Readonly<Record<'major' | 'minor', readonly IntervalName[]>> = {
  major: ['r', 'M2', 'M3', 'P4', 'P5', 'm6', 'M6', 'M7'],
  minor: ['r', 'M2', 'm3', 'P4', 'P5', 'm6', 'M6', 'M7'],
}

const keyOf = (root: SpelledNote, minor: boolean): Key => ({
  tonic: tonicSpelling(pitchClassOf(root), minor),
  minor,
})

const sixthChord = (root: SpelledNote, minor: boolean): Chord => ({
  root,
  quality: minor ? 'm6' : 'six',
})

export function sixthDiminishedScale(choice: {
  readonly root: SpelledNote
  readonly minor: boolean
  readonly octaves: number
}): Performance {
  const { root, minor, octaves } = choice
  const tones = tonesOf(root, SIXTH_DIMINISHED[minor ? 'minor' : 'major'])
  const tonic = tonicKey(root, octaves)
  const hand = (side: Hand): Played[] =>
    upAndBack(
      range(0, 8 * octaves).map(
        toneDegrees(tones, side === 'rh' ? tonic : midi(tonic - leftHandBelow(octaves))),
      ),
    )
  return exercisePerformance({
    key: keyOf(root, minor),
    notes: inEighths({ rh: hand('rh'), lh: hand('lh') }),
    harmony: [{ chord: sixthChord(root, minor), startTick: 0 }],
  })
}

const LEFT_TOP = 69

function lowered(voiced: readonly (readonly Played[])[]): { voiced: Played[][]; down: number } {
  const dropped = Math.max(...voiced.map((keys) => (keys[2]?.midi ?? 0) - 12))
  const down = Math.max(0, Math.ceil((dropped - LEFT_TOP) / 12)) * 12
  return {
    voiced: voiced.map((keys) => keys.map((key) => ({ ...key, midi: midi(key.midi - down) }))),
    down,
  }
}

const dropTwo = (voiced: readonly (readonly Played[])[]) => ({
  rh: voiced.map((keys) => keys.filter((_, i) => i !== 2)),
  lh: voiced.map((keys) => (keys[2] ? [{ ...keys[2], midi: midi(keys[2].midi - 12) }] : [])),
})

export function sixthDiminishedChords(choice: {
  readonly root: SpelledNote
  readonly minor: boolean
  readonly voicing: 'close' | 'drop2'
}): Performance {
  const { root, minor } = choice
  const tones = tonesOf(root, SIXTH_DIMINISHED[minor ? 'minor' : 'major'])
  const tonic = MIDDLE_C + pitchClassOf(root)
  const place = toneDegrees(tones, midi(tonic))
  const leading = tones[7]?.note
  if (!leading) throw new RangeError('A 6th-diminished scale has eight notes')
  const tops = [...range(0, 8), ...range(7, 0)].map((degree) => degree + 8)
  const { voiced, down } = lowered(tops.map((top) => [top - 6, top - 4, top - 2, top].map(place)))
  const bass: Played = { midi: midi(tonic - down - 12), spelled: root }
  const bars = Math.ceil((tops.length * QUARTER) / BAR)
  const notes =
    choice.voicing === 'drop2'
      ? inBeats(dropTwo(voiced), QUARTER)
      : [
          ...inBeats({ rh: voiced }, QUARTER),
          ...inBeats({ lh: Array.from({ length: bars }, () => [bass]) }, BAR),
        ]
  return exercisePerformance({
    key: keyOf(root, minor),
    notes,
    harmony: tops.map((top, i) => ({
      chord: top % 2 === 0 ? sixthChord(root, minor) : ({ root: leading, quality: 'o7' } as const),
      startTick: i * QUARTER,
    })),
  })
}

const CHORD_TONE_AT = { root: 0, third: 2, fifth: 4, seventh: 6 } as const
export type ChordToneFrom = keyof typeof CHORD_TONE_AT

const BEBOP_DOMINANT: readonly IntervalName[] = ['r', 'M2', 'M3', 'P4', 'P5', 'M6', 'm7', 'M7']

export function dominantScale(choice: {
  readonly root: SpelledNote
  readonly from: ChordToneFrom
}): Performance {
  const dominantRoot = spellAbove(choice.root, INTERVALS.P5)
  const tones = tonesOf(dominantRoot, BEBOP_DOMINANT)
  const pc = pitchClassOf(dominantRoot)
  const place = toneDegrees(tones, midi(MIDDLE_C + 12 + pc + (pc < 7 ? 12 : 0)))
  const start = CHORD_TONE_AT[choice.from]
  const keys = range(start, start - 16).map(place)
  const chord: Chord = { root: dominantRoot, quality: 'd7' }
  const line = inEighths({ rh: keys })
  const bars = Math.ceil(Math.max(...line.map((n) => n.startTick + n.durationTicks)) / BAR)
  return exercisePerformance({
    key: { tonic: choice.root, minor: false },
    notes: [...line, ...inBeats({ lh: Array.from({ length: bars }, () => shell(chord)) }, BAR)],
    harmony: [{ chord, startTick: 0 }],
  })
}

const TWO_FIVE_ONE = [1, 4, 0] as const

const nearest = (degrees: readonly number[], after: number | undefined): number[] => {
  const [first] = degrees
  if (after === undefined || first === undefined) return [...degrees]
  const shift = Math.round((after - first) / 7) * 7
  return degrees.map((degree) => degree + shift)
}

export function arpeggiosFromTheThird(choice: { readonly root: SpelledNote }): Performance {
  const { root } = choice
  const place = scaleDegrees(root, 'major', midi(MIDDLE_C + pitchClassOf(root)))
  let last: number | undefined
  const bars = TWO_FIVE_ONE.map((degree) => {
    const line = nearest(
      [2, 4, 6, 8, 7, 6, 5, 4].map((step) => degree + step),
      last,
    )
    last = line.at(-1)
    return line
  })
  const home = nearest([0], last)
  const chords = TWO_FIVE_ONE.map((degree) => scaleChordAt(root, 'major', degree, 5))
  const sevenths = TWO_FIVE_ONE.map((degree) => scaleChordAt(root, 'major', degree, 4))
  const shells = [...sevenths, sevenths[2]].map((chord) => (chord ? shell(chord) : []))
  const rh: LineNote[] = [
    ...inEighths({ rh: bars.flat().map(place) }).filter((n) => n.startTick < 3 * BAR),
    ...inEighths({ rh: home.map(place) }, 3 * BAR),
  ]
  return exercisePerformance({
    key: { tonic: root, minor: false },
    notes: [...rh, ...inBeats({ lh: shells }, BAR)],
    harmony: [...chords, chords[2]].flatMap((chord, i) =>
      chord ? [{ chord, startTick: i * BAR }] : [],
    ),
  })
}

export function dropTwoSevenths(choice: {
  readonly root: SpelledNote
  readonly inversion: number
}): Performance {
  const { root } = choice
  const inversion = Math.min(Math.max(choice.inversion, 0), 3)
  const place = scaleDegrees(root, 'major', midi(MIDDLE_C + pitchClassOf(root)))
  const degrees = [...range(0, 7), ...range(6, 0)]
  const { voiced } = lowered(
    degrees.map((degree) =>
      [0, 1, 2, 3].map((k) => {
        const at = inversion + k
        return place(degree + 2 * (at % 4) + 7 * Math.floor(at / 4))
      }),
    ),
  )
  return exercisePerformance({
    key: { tonic: root, minor: false },
    notes: inBeats(dropTwo(voiced), HALF),
    harmony: degrees.map((degree, i) => ({
      chord: scaleChordAt(root, 'major', degree % 7, 4),
      startTick: i * HALF,
    })),
  })
}
