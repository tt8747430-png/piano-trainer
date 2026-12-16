import {
  fingeringsOf,
  midi,
  kindComingDown,
  PIANO,
  pitchClassOf,
  type Midi,
  ownFingering,
  runFingering,
  scaleKey,
  spellScale,
  type Fingering,
  type Hand,
  type ScaleKind,
  type SpelledNote,
} from '@/shared/lib/music'
import type { Performance } from '@/shared/lib/arrangement'
import {
  fingered,
  inEighths,
  handBelow,
  leftHandBelow,
  range,
  scaleDegrees,
  tonicChord,
  tonicKey,
  upAndBack,
  type Played,
} from './line'
import { exercisePerformance, type LineNote } from './performance'

interface ScaleRun {
  readonly root: SpelledNote
  readonly kind: ScaleKind
  readonly octaves: number
}

export function overTonic(run: ScaleRun, notes: readonly LineNote[]): Performance {
  return exercisePerformance({
    key: scaleKey(run.root, run.kind),
    notes,
    harmony: [{ chord: tonicChord(run.root, run.kind), startTick: 0 }],
  })
}

const HAND_OCTAVES = [1, 2, 3, 4, 5, 6, 7] as const

export interface HandOctaves {
  readonly rh: number
  readonly lh: number
}

interface StartedRun extends ScaleRun {
  readonly start: number
}

const tonicIn = (root: SpelledNote, octave: number): Midi =>
  midi(12 * (octave + 1) + pitchClassOf(root))

const octaveOfKey = (key: Midi): number => Math.floor(key / 12) - 1

function ownTonics(run: StartedRun): HandOctaves {
  const tonic = tonicKey(
    run.root,
    run.octaves,
    spellScale(run.root, run.kind)[run.start]?.semitones,
  )
  return { rh: tonic, lh: tonic - leftHandBelow(run.octaves) }
}

export function ownHandOctaves(run: StartedRun): HandOctaves {
  const own = ownTonics(run)
  return { rh: octaveOfKey(midi(own.rh)), lh: octaveOfKey(midi(own.lh)) }
}

function runSpan(run: StartedRun, tonic: Midi): { low: number; high: number } {
  const count = spellScale(run.root, run.kind).length
  const degrees = range(run.start, run.start + count * run.octaves)
  const keys = [run.kind, kindComingDown(run.kind)].flatMap((kind) =>
    degrees.map(scaleDegrees(run.root, kind, tonic)).map((key) => key.midi),
  )
  return { low: Math.min(...keys), high: Math.max(...keys) }
}

function outOfKeys(run: StartedRun, octave: number): 'above' | 'below' | undefined {
  const { low, high } = runSpan(run, tonicIn(run.root, octave))
  return high > PIANO.to ? 'above' : low < PIANO.from ? 'below' : undefined
}

export function handOctaves(
  run: StartedRun,
): readonly { readonly octave: number; readonly out?: 'above' | 'below' }[] {
  return HAND_OCTAVES.map((octave) => {
    const out = outOfKeys(run, octave)
    return out ? { octave, out } : { octave }
  })
}

export function scaleExercise(run: FingeredRun): Performance {
  return overTonic(run, inEighths(scaleRunHands(run)))
}

interface FingeredRun extends StartedRun {
  readonly fingering: Fingering
  readonly startOctaves?: Partial<HandOctaves>
}

export function scaleRunHands(run: FingeredRun): Readonly<Record<Hand, readonly Played[]>> {
  const { root, kind, octaves, start } = run
  const count = spellScale(root, kind).length
  const way = fingeringsOf(kind, start).includes(run.fingering)
    ? run.fingering
    : ownFingering(kind, start)
  const degrees = range(start, start + count * octaves)
  const own = ownTonics(run)
  const tonicOf = (hand: Hand): Midi => {
    const asked = run.startOctaves?.[hand]
    return asked !== undefined && outOfKeys(run, asked) === undefined
      ? tonicIn(root, asked)
      : midi(own[hand])
  }
  const handRun = (scale: ScaleKind, hand: Hand): Played[] => {
    const place = scaleDegrees(root, scale, tonicOf(hand))
    const keys = degrees.map(place)
    const fingers = runFingering(
      root,
      scale,
      start,
      keys.map((key) => key.midi),
      hand,
      way,
    )
    return fingered(keys, fingers)
  }
  const down = kindComingDown(kind)
  const both = (hand: Hand) => [...handRun(kind, hand), ...handRun(down, hand).reverse().slice(1)]
  return { rh: both('rh'), lh: both('lh') }
}

export function sequenceExercise(
  run: ScaleRun & { readonly figure: readonly number[] },
): Performance {
  const { root, kind, octaves, figure } = run
  const top = spellScale(root, kind).length * octaves
  const span = Math.max(...figure)
  const up = range(0, top - span).flatMap((from) => figure.map((step) => from + step))
  const down = range(top, span).flatMap((from) => figure.map((step) => from - step))
  const degrees = [...up, ...down]
  if (degrees.at(-1) !== 0) degrees.push(0)
  const keys = degrees.map(scaleDegrees(root, kind, tonicKey(root, octaves)))
  return overTonic(run, inEighths({ rh: keys, lh: handBelow(keys, leftHandBelow(octaves)) }))
}

export function contraryExercise(run: ScaleRun): Performance {
  const { root, kind, octaves } = run
  const count = spellScale(root, kind).length
  const top = count * octaves
  const tonic = tonicKey(root)
  const way = ownFingering(kind, 0)
  const hand = (side: Hand): Played[] => {
    const degrees = side === 'rh' ? range(0, top) : range(-top, 0)
    const keys = degrees.map(scaleDegrees(root, kind, tonic))
    const fingers = runFingering(
      root,
      kind,
      0,
      keys.map((key) => key.midi),
      side,
      way,
    )
    const bottomUp = fingered(keys, fingers)
    const out = side === 'rh' ? bottomUp : [...bottomUp].reverse()
    return upAndBack(out)
  }
  return overTonic(run, inEighths({ rh: hand('rh'), lh: hand('lh') }))
}
