import {
  middleOf,
  midi,
  pitchClass,
  type Midi,
  type PitchClass,
  type Tone,
} from '@/shared/lib/music'

const LOWEST_BASE = 52
const HIGHEST_BASE = 64
const MIDDLE_C = 60
const HOME = 64
const HOME_WEIGHT = 0.25
const TOP_WEIGHT = 0.5

const ascending = (a: number, b: number) => a - b

const voicingFrom = (base: number, pcs: readonly PitchClass[]): number[] =>
  pcs.map((pc) => base + pitchClass(pc - base)).sort(ascending)

function distance(voicing: readonly number[], before: readonly number[] | null): number {
  if (!before) return Math.abs((voicing[0] ?? MIDDLE_C) - MIDDLE_C)
  const lastVoice = before.length - 1
  let moved = 0
  voicing.forEach((m, i) => {
    moved += Math.abs(m - (before[Math.min(i, lastVoice)] ?? m))
  })
  const top = Math.abs((voicing.at(-1) ?? 0) - (before.at(-1) ?? 0))
  return moved + TOP_WEIGHT * top + HOME_WEIGHT * Math.abs(middleOf(voicing) - HOME)
}

export function voiceLead(previous: readonly Midi[] | null, pcs: readonly PitchClass[]): Midi[] {
  const before = previous?.length ? [...previous].sort(ascending) : null
  let nearest: number[] = []
  let shortest = Infinity
  for (let base = LOWEST_BASE; base <= HIGHEST_BASE; base++) {
    const voicing = voicingFrom(base, pcs)
    const moved = distance(voicing, before)
    if (moved < shortest) {
      shortest = moved
      nearest = voicing
    }
  }
  return nearest.map(midi)
}

export function rightHandPitchClasses(tones: readonly Tone[]): PitchClass[] {
  const upper = tones.length >= 4 ? rootless(tones) : tones
  return upper.map((tone) => tone.pitchClass)
}

function rootless(tones: readonly Tone[]): readonly Tone[] {
  const upper = tones.slice(1)
  return upper.length > 4 ? upper.filter((tone) => tone.role !== '5th').slice(0, 4) : upper
}

const TENSIONS = new Set(['9th', '11th', '13th'])

export function inversionPitchClasses(tones: readonly Tone[]): PitchClass[] {
  if (tones.length <= 4) return tones.map((tone) => tone.pitchClass)
  const fitted = rootless(tones)
  const first = fitted.find((tone) => TENSIONS.has(tone.role))
  const ordered = first ? [first, ...fitted.filter((tone) => tone !== first)] : fitted
  return ordered.map((tone) => tone.pitchClass)
}

export function voiceInversion(
  previous: readonly Midi[] | null,
  pcs: readonly PitchClass[],
  inversion: number,
): Midi[] {
  const lowest = pcs[Math.min(inversion, pcs.length - 1)] ?? 0
  const before = previous?.length ? [...previous].sort(ascending) : null
  let nearest: number[] = []
  let shortest = Infinity
  for (let base = LOWEST_BASE; base <= HIGHEST_BASE; base++) {
    if (pitchClass(base) !== lowest) continue
    const voicing = voicingFrom(base, pcs)
    const moved = distance(voicing, before)
    if (moved < shortest) {
      shortest = moved
      nearest = voicing
    }
  }
  return nearest.map(midi)
}
