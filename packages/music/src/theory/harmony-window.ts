import { nameChords, type FoundChord } from './chord-finder'
import type { ChordParts } from './chord-parts'
import { pitchClass, type Midi, type PitchClass } from './pitch'
import type { Key } from './key'
import type { Tick } from './time'

export interface SoundingNote {
  readonly midi: Midi
  readonly start: Tick
  readonly duration: Tick
}

export interface HarmonyWindow {
  readonly from: Tick
  readonly to: Tick
}

const LIGHT_SHARE = 1 / 3

const isPlain = (parts: ChordParts): boolean =>
  parts.added.length === 0 && parts.alterations.length === 0

const sounding = (notes: readonly SoundingNote[], { from, to }: HarmonyWindow) =>
  notes.flatMap((note) => {
    const heard = Math.min(to, note.start + note.duration) - Math.max(from, note.start)
    return heard > 0 ? [{ midi: note.midi, heard }] : []
  })

export function harmonyIn(
  notes: readonly SoundingNote[],
  window: HarmonyWindow,
  key?: Key,
): FoundChord | undefined {
  const heard = sounding(notes, window)
  const [whole] = nameChords(
    heard.map((note) => note.midi),
    key,
  )
  const weights = new Map<PitchClass, number>()
  for (const note of heard)
    weights.set(pitchClass(note.midi), (weights.get(pitchClass(note.midi)) ?? 0) + note.heard)
  const light = [...weights]
    .filter(([, weight]) => weight < (window.to - window.from) * LIGHT_SHARE)
    .sort(([, a], [, b]) => a - b)
    .map(([pc]) => pc)
  let kept = heard
  for (const pc of light) {
    kept = kept.filter((note) => pitchClass(note.midi) !== pc)
    const [simpler] = nameChords(
      kept.map((note) => note.midi),
      key,
    )
    if (simpler && isPlain(simpler.parts) && simpler.leftOut.length === 0) return simpler
  }
  return whole
}
