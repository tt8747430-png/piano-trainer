import {
  keyScale,
  midi,
  OCTAVE,
  pitchClass,
  pitchClassOf,
  scaleIntervals,
  spellAbove,
  spellChord,
  spellInKey,
  spellScale,
  type ChordRole,
  type ChordQuality,
  type Inversion,
  type Key,
  type Midi,
  type PitchClass,
  type ScaleKind,
  type SpelledNote,
  type Tone,
  PIANO,
} from '@piano/music'
import { aboveRoot, chordStack, type ChordStack } from './chord-stack'
import type { FigureToken } from './types'
import {
  inversionPitchClasses,
  rightHandPitchClasses,
  voiceInversion,
  nearestVoicing,
} from './nearest-voicing'

interface FullStack extends ChordStack {
  readonly seventh: number
}

interface TokenNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
}

export interface ChordContext {
  readonly stack: FullStack
  readonly bassStack: FullStack
  readonly major: boolean
  readonly pitchClasses: readonly PitchClass[]
  readonly root: Midi
  readonly bass: Midi
  readonly triad: readonly Midi[]
  readonly voiced: readonly Midi[]
  readonly key: Key
  readonly tones: readonly Tone[]
  readonly rootNote: SpelledNote
  readonly bassNote: SpelledNote
  readonly nextBass: TokenNote
}

interface ContextChord {
  readonly root: SpelledNote
  readonly bass: SpelledNote
  readonly tones: readonly Tone[]
}

function fullStack(tones: readonly Tone[], bass: PitchClass, key: Key): FullStack {
  const stack = chordStack(tones, bass)
  return { ...stack, seventh: stack.seventh ?? keySeventh(bass, key) }
}

const keySeventh = (bass: PitchClass, key: Key): number =>
  spellScale(key.tonic, keyScale(key)).some((tone) => tone.pitchClass === pitchClass(bass + 11))
    ? 11
    : 10

export function bassOf(spelled: SpelledNote): TokenNote {
  const pc = pitchClassOf(spelled)
  return { midi: midi(pc + (pc >= 7 ? 24 : 36)), spelled }
}

export type RightHandPosition = Inversion | 'nearest' | null

export function chordContext(
  chord: ContextChord,
  previous: readonly Midi[] | null,
  key: Key,
  position: RightHandPosition,
): ChordContext {
  const rootPc = pitchClassOf(chord.root)
  const bassPc = pitchClassOf(chord.bass)
  const bass = bassOf(chord.bass)
  const stack = fullStack(chord.tones, rootPc, key)
  const root = midi(55 + pitchClass(rootPc - 7))
  const voiced =
    position === null
      ? nearestVoicing(previous, rightHandPitchClasses(chord.tones))
      : position === 'nearest'
        ? nearestVoicing(previous, inversionPitchClasses(chord.tones))
        : voiceInversion(previous, inversionPitchClasses(chord.tones), position)
  return {
    stack,
    bassStack: fullStack(chord.tones, bassPc, key),
    major: stack.third === MAJOR_THIRD,
    pitchClasses: chord.tones.map((tone) => tone.pitchClass),
    root,
    bass: bass.midi,
    triad: [...new Set([root, root + stack.third, root + stack.fifth])].map(midi),
    voiced,
    key,
    tones: chord.tones,
    rootNote: chord.root,
    bassNote: chord.bass,
    nextBass: bass,
  }
}

export function spellInChord(context: ChordContext, keys: readonly number[]): TokenNote[] {
  return keys.map((key) => ({
    midi: midi(key),
    spelled:
      context.tones.find((tone) => tone.pitchClass === pitchClass(key))?.note ??
      spellInKey(pitchClass(key), context.key),
  }))
}

export const leadInTo = (bass: number, lowest: number): number =>
  bass > lowest ? bass - 1 : bass + 11

const stepsFrom = (from: SpelledNote, steps: number, key: number): TokenNote => ({
  midi: midi(key),
  spelled: spellAbove(from, { steps, semitones: pitchClass(key - pitchClassOf(from)) }),
})

const KEY_TRIAD_ROOTS = {
  I: { steps: 0, semitones: 0 },
  IV: { steps: 3, semitones: 5 },
  V: { steps: 4, semitones: 7 },
} as const

function keyTriad(triad: keyof typeof KEY_TRIAD_ROOTS, context: ChordContext): TokenNote[] {
  const quality: ChordQuality = triad === 'V' || !context.key.minor ? 'maj' : 'min'
  const tones = spellChord(spellAbove(context.key.tonic, KEY_TRIAD_ROOTS[triad]), quality)
  return nearestVoicing(
    context.voiced,
    tones.map((tone) => tone.pitchClass),
  ).map((key) => ({
    midi: key,
    spelled:
      tones.find((tone) => tone.pitchClass === pitchClass(key))?.note ??
      spellInKey(pitchClass(key), context.key),
  }))
}

function invert(notes: readonly number[], times: number): number[] {
  const inverted = [...notes].sort((a, b) => a - b)
  for (let i = 0; i < times; i++) inverted.push((inverted.shift() ?? 0) + 12)
  return inverted
}

const ROLE_OF_STEP: readonly ChordRole[] = ['root', '9th', '3rd', '11th', '5th', '13th', '7th']
const PLAIN_STEPS: Readonly<Record<number, number>> = { 1: 2, 3: 5, 5: 9 }
const MAJOR_SECOND = 2
const MAJOR_THIRD = 4
const MINOR_THIRD = 3
const PERFECT_FOURTH = 5
const DIMINISHED_FIFTH = 6
const MINOR_SEVENTH = 10

interface DegreesFrom {
  readonly key: Midi
  readonly note: SpelledNote
  readonly stack: FullStack
  readonly added: readonly Tone[]
}

function degreeNotes(degree: number, from: DegreesFrom, context: ChordContext): TokenNote[] {
  const step = (degree - 1) % 7
  const octaves = 12 * Math.floor((degree - 1) / 7)
  const { third, fifth, seventh } = from.stack
  const stacked = new Map([
    [2, third],
    [4, fifth],
    [6, seventh],
  ]).get(step)
  if (stacked !== undefined) return spellInChord(context, [from.key + stacked + octaves])
  const own = aboveRoot(from.added, ROLE_OF_STEP[step] ?? 'root')
  return [stepsFrom(from.note, step, from.key + (own ?? PLAIN_STEPS[step] ?? 0) + octaves)]
}

const semitonesOf = (kind: ScaleKind): number[] =>
  scaleIntervals(kind).map((interval) => interval.semitones)

function keyScaleFrom(root: PitchClass, key: Key): number[] | undefined {
  const kinds: ScaleKind[] =
    key.minor && !key.mode ? ['natural', 'harmonic', 'melodic'] : [keyScale(key)]
  return kinds
    .map((kind) => spellScale(key.tonic, kind).map((tone) => tone.pitchClass))
    .filter((scale) => scale.includes(root))
    .map((scale) => scale.map((pc) => pitchClass(pc - root)).sort((a, b) => a - b))[0]
}

function chordScale({ tones, root, key }: ChordContext): number[] {
  const minor = aboveRoot(tones, '3rd') === MINOR_THIRD
  const diminished = aboveRoot(tones, '5th') === DIMINISHED_FIFTH
  const dominant = !minor && aboveRoot(tones, '7th') === MINOR_SEVENTH
  const plain = diminished ? 'locrian' : minor ? 'natural' : 'major'
  const scale = keyScaleFrom(pitchClass(root), key) ?? semitonesOf(plain)
  const own = scale.map((_, step) => aboveRoot(tones, ROLE_OF_STEP[step] ?? 'root'))
  const chordSteps = scale.map((semitones, step) => own[step] ?? semitones)
  const leastSecond = dominant || diminished ? 1 : MAJOR_SECOND
  return chordSteps.map((semitones, step) => {
    if (own[step] !== undefined || step % 2 === 0) return semitones
    const over = step === 1 ? leastSecond : (chordSteps[step - 1] ?? 0) + 1
    const under = (chordSteps[step + 1] ?? OCTAVE) - 1
    const fourth = step === 3 && minor ? PERFECT_FOURTH : under
    return Math.max(over, Math.min(semitones, under, fourth))
  })
}

const scaleStepAbove = (steps: number, context: ChordContext): number =>
  (chordScale(context)[steps % 7] ?? 0) + 12 * Math.floor(steps / 7)

export function tokenNotes(token: FigureToken, context: ChordContext): TokenNote[] {
  switch (token.kind) {
    case 'chord':
      return spellInChord(context, context.voiced)
    case 'triad':
      return spellInChord(
        context,
        invert(context.triad, token.inversion).map((m) => m + 12 * token.octaves),
      )
    case 'upper-voices':
      return spellInChord(context, context.voiced.slice(1))
    case 'voice': {
      const count = context.voiced.length
      const voice = context.voiced[token.index % count] ?? context.root
      return spellInChord(context, [voice + 12 * Math.floor(token.index / count)])
    }
    case 'key-triad':
      return keyTriad(token.triad, context)
    case 'bass-degree':
      return degreeNotes(
        token.degree,
        {
          key: context.bass,
          note: context.bassNote,
          stack: context.bassStack,
          added: pitchClass(context.bass) === pitchClass(context.root) ? context.tones : [],
        },
        context,
      )
    case 'scale-degree':
      return [
        stepsFrom(
          context.rootNote,
          token.degree,
          context.root + scaleStepAbove(token.degree, context),
        ),
      ]
    case 'below-root':
      return [
        stepsFrom(
          context.rootNote,
          token.semitones === 3 ? -2 : -1,
          context.root - token.semitones,
        ),
      ]
    case 'shell': {
      const sevenths = context.tones.some((tone) => tone.role === '7th')
      const { fifth, seventh } = context.bassStack
      return spellInChord(context, [context.bass + (sevenths ? seventh : fifth)])
    }
    case 'approach':
      return [stepsFrom(context.nextBass.spelled, -1, leadInTo(context.nextBass.midi, PIANO.from))]
    case 'chord-degree':
      return degreeNotes(
        token.degree,
        {
          key: context.root,
          note: context.rootNote,
          stack: context.stack,
          added: context.tones,
        },
        context,
      )
  }
}
