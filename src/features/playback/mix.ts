import type { SoundGain, SoundPan } from '@/shared/api/audio'
import type { StaffId } from '@piano/music/notation'
import { volumeGain, type Audible } from '@/shared/lib/schedule'
import type { NoteVoice } from '@piano/music'
import { noteStaff } from '@/entities/piece'
import { PAN, type SoundSettings } from '@/entities/settings'
import { voiceTrack, type VoiceTrackId } from './staves'

type MixPart = StaffId | VoiceTrackId | 'recording' | 'click'

export interface Mix extends Readonly<Partial<Record<MixPart | 'master', number>>> {
  readonly pans?: Readonly<Partial<Record<StaffId, number>>>
}

export const soundMix = (sound: SoundSettings): Mix => ({
  ...Object.fromEntries(
    Object.entries(sound.staves).map(([staff, percent]) => [staff, volumeGain(percent ?? 100)]),
  ),
  master: volumeGain(sound.master),
  recording: volumeGain(sound.recording),
  click: volumeGain(sound.click),
  pans: Object.fromEntries(
    Object.entries(sound.pans).map(([staff, pan]) => [staff, (pan ?? 0) / PAN.max]),
  ),
})

export const partGain = (mix: Mix, part: MixPart): number => (mix[part] ?? 1) * (mix.master ?? 1)

const noteGain = (mix: Mix, staff: StaffId, voice: NoteVoice): number =>
  partGain(mix, staff) * (mix[voiceTrack(staff, voice)] ?? 1)

export const turnedUp = (mix: Mix): Mix => ({
  ...mix,
  ...Object.fromEntries(
    Object.entries(mix).flatMap(([part, gain]) =>
      part !== 'master' && gain === 0 ? [[part, 1]] : [],
    ),
  ),
})

export const heardIn = (hands: Audible, mix: Mix): Audible => ({
  rh: hands.rh && partGain(mix, 'treble') > 0,
  lh: hands.lh && partGain(mix, 'bass') > 0,
  staff: hands.staff,
})

export const mixGain =
  (mix: () => Mix): SoundGain =>
  (sound) =>
    sound.kind === 'click'
      ? partGain(mix(), 'click')
      : sound.kind === 'note' && sound.part
        ? noteGain(mix(), noteStaff({ hand: sound.part, staff: sound.staff }), sound.voice ?? 1)
        : 1

export const mixPan =
  (mix: () => Mix): SoundPan =>
  (sound) =>
    sound.kind === 'note' && sound.part
      ? (mix().pans?.[noteStaff({ hand: sound.part, staff: sound.staff })] ?? 0)
      : 0
