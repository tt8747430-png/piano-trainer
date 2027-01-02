import type { Performance } from '@piano/music/arrangement'
import { TICKS_PER_BEAT, type Midi } from '@piano/music'
import { schedule, type Audible, type NoteSound, type Sound } from './schedule'

export function barSounds(
  performance: Performance,
  bar: number,
  options: { readonly tempo: number; readonly hands: Audible },
): Sound[] {
  const placed = performance.bars[bar]
  if (!placed) return []
  const toTick = placed.startTick + placed.beats * TICKS_PER_BEAT
  const { sounds, end } = schedule(performance, { ...options, fromTick: placed.startTick, toTick })
  return sounds.filter((sound) => sound.at < end - 1e-9)
}

const BLOCK = { duration: 1.6, velocity: 0.18 } as const
const ARPEGGIO = { gap: 0.22, duration: 1.4, velocity: 0.2 } as const

export const notesInTurn = (keys: readonly Midi[], level = 1): NoteSound[] =>
  keys.map((key, i) => ({
    kind: 'note',
    midi: key,
    at: i * ARPEGGIO.gap,
    duration: ARPEGGIO.duration,
    velocity: ARPEGGIO.velocity * level,
  }))

export function chordSounds(
  keys: readonly Midi[],
  options: { readonly arpeggio: boolean; readonly level?: number },
): NoteSound[] {
  const level = options.level ?? 1
  const upwards = keys.toSorted((a, b) => a - b)
  if (options.arpeggio) return notesInTurn(upwards, level)
  return upwards.map((key) => ({
    kind: 'note',
    midi: key,
    at: 0,
    duration: BLOCK.duration,
    velocity: BLOCK.velocity * level,
  }))
}

const NEXT_AFTER = { block: 1.1, roll: 0.7 } as const

export function turnStarts(
  chords: readonly (readonly Midi[])[],
  options: { readonly arpeggio: boolean },
): number[] {
  let at = 0
  return chords.map((keys) => {
    const start = at
    at += options.arpeggio ? (keys.length - 1) * ARPEGGIO.gap + NEXT_AFTER.roll : NEXT_AFTER.block
    return start
  })
}

export function chordsInTurn(
  chords: readonly (readonly Midi[])[],
  options: { readonly arpeggio: boolean },
): NoteSound[] {
  const starts = turnStarts(chords, options)
  return chords.flatMap((keys, i) =>
    chordSounds(keys, options).map((sound) => ({ ...sound, at: sound.at + (starts[i] ?? 0) })),
  )
}

export const INTERVAL_WAYS = ['up', 'down', 'together'] as const
export type IntervalWay = (typeof INTERVAL_WAYS)[number]

const MELODIC = { gap: 0.6, duration: 1.2, velocity: 0.2 } as const

export function intervalSounds(low: Midi, high: Midi, way: IntervalWay): NoteSound[] {
  const order = way === 'down' ? [high, low] : [low, high]
  return order.map((key, i) => ({
    kind: 'note',
    midi: key,
    at: way === 'together' ? 0 : i * MELODIC.gap,
    duration: MELODIC.duration,
    velocity: way === 'together' ? BLOCK.velocity : MELODIC.velocity,
  }))
}

export const PRACTICE_RHYTHM_IDS = [
  'even',
  'long-short',
  'short-long',
  'long-short-short-short',
  'short-short-short-long',
] as const
export type PracticeRhythm = (typeof PRACTICE_RHYTHM_IDS)[number]

export const PRACTICE_RHYTHMS: Readonly<Record<PracticeRhythm, readonly number[]>> = {
  even: [1],
  'long-short': [1.5, 0.5],
  'short-long': [0.5, 1.5],
  'long-short-short-short': [2, 2 / 3, 2 / 3, 2 / 3],
  'short-short-short-long': [2 / 3, 2 / 3, 2 / 3, 2],
}

const WALKED = { struck: 0.16, rolled: 0.2, legato: 0.95 } as const

export function walkSounds(
  chords: readonly (readonly Midi[])[],
  options: { readonly arpeggio: boolean; readonly tempo: number },
): NoteSound[] {
  const beat = 60 / options.tempo
  const sounds: NoteSound[] = []
  let at = 0
  for (const chord of chords) {
    const keys = [...chord].sort((a, b) => a - b)
    const length = (options.arpeggio ? Math.max(2, Math.ceil(keys.length / 2)) : 2) * beat
    keys.forEach((key, i) => {
      const offset = options.arpeggio ? (i * beat) / 2 : 0
      sounds.push({
        kind: 'note',
        midi: key,
        at: at + offset,
        duration: (length - offset) * WALKED.legato,
        velocity: options.arpeggio ? WALKED.rolled : WALKED.struck,
      })
    })
    at += length
  }
  return sounds
}
