import type { Midi } from '@/shared/lib/music'
import {
  SOFT_GAIN,
  touchVelocity,
  velocityGain,
  type NoteSound,
  type Touch,
} from '@/shared/lib/schedule'
import type { PedalPress, Take, TakeNote } from './types'

function nextStrikes(notes: readonly TakeNote[]): Map<TakeNote, number> {
  const byKey = new Map<Midi, TakeNote[]>()
  for (const note of notes) {
    const struck = byKey.get(note.midi) ?? []
    struck.push(note)
    byKey.set(note.midi, struck)
  }
  const next = new Map<TakeNote, number>()
  for (const struck of byKey.values()) {
    let after: number | undefined
    let previous: number | undefined
    for (let i = struck.length - 1; i >= 0; i--) {
      const note = struck[i]
      if (!note) continue
      if (note.at !== previous) after = previous
      if (after !== undefined) next.set(note, after)
      previous = note.at
    }
  }
  return next
}

function soundsUntil(note: TakeNote, pedals: readonly PedalPress[]): number {
  const release = note.at + note.held
  let end = release
  for (let moved = true; moved;) {
    moved = false
    for (const press of pedals) {
      const holds =
        press.pedal === 'sustain'
          ? press.down <= end && end < press.up
          : press.pedal === 'sostenuto' && note.at <= press.down && press.down < release
      if (holds && press.up > end) {
        end = press.up
        moved = true
      }
    }
  }
  return end
}

const struckSoft = (note: TakeNote, pedals: readonly PedalPress[]): boolean =>
  pedals.some((press) => press.pedal === 'soft' && press.down <= note.at && note.at < press.up)

export function takeSounds(take: Take, touch: Touch): NoteSound[] {
  const notes = take.notes.toSorted((a, b) => a.at - b.at)
  const next = nextStrikes(notes)
  return notes.map((note) => {
    const sounding = soundsUntil(note, take.pedals)
    const end = Math.min(sounding, next.get(note) ?? sounding)
    const gain = velocityGain(touchVelocity(note.velocity, touch))
    return {
      kind: 'note',
      midi: note.midi,
      at: note.at / 1000,
      duration: (end - note.at) / 1000,
      velocity: struckSoft(note, take.pedals) ? gain * SOFT_GAIN : gain,
    }
  })
}

export function takeSoundsFrom(take: Take, touch: Touch, fromMs: number): NoteSound[] {
  const from = fromMs / 1000
  return takeSounds(take, touch)
    .filter((sound) => sound.at >= from)
    .map((sound) => ({ ...sound, at: sound.at - from }))
}
