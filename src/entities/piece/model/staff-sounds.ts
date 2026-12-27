import type { NoteHand, Performance } from '@piano/music/arrangement'
import type { PitchedInstrument } from '@piano/music'
import { singleStaff, type StaffId } from '@piano/music/notation'
import { playersOf, type Cast } from './players'
import { instrumentStaves, type Instrument } from './types'

const SAMPLED: Readonly<Partial<Record<Instrument, PitchedInstrument>>> = {
  organ: 'churchOrgan',
}

export const soundOfInstrument = (instrument: Instrument): PitchedInstrument =>
  SAMPLED[instrument] ?? 'piano'

export const noteStaff = (note: { readonly hand: NoteHand; readonly staff?: number }): StaffId =>
  note.hand === 'rh' ? 'treble' : note.hand === 'lh' ? 'bass' : singleStaff(note.staff ?? 0)

export function staffSounds(cast: Cast): ReadonlyMap<StaffId, PitchedInstrument> {
  const sounds = new Map<StaffId, PitchedInstrument>()
  for (const player of playersOf(cast))
    for (const held of player.instruments)
      for (const staff of instrumentStaves(held))
        sounds.set(staff, soundOfInstrument(held.instrument))
  return sounds
}

export function withStaffSounds(performance: Performance, cast: Cast): Performance {
  const sounds = staffSounds(cast)
  if ([...sounds.values()].every((sound) => sound === 'piano')) return performance
  return {
    ...performance,
    notes: performance.notes.map((n) => {
      const sound = sounds.get(noteStaff(n))
      return sound === undefined || sound === 'piano' ? n : { ...n, instrument: sound }
    }),
  }
}
