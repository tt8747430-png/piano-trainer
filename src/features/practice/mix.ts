import type { SoundGain } from '@/shared/api/audio'
import type { StaffId } from '@/shared/lib/notation'
import type { Audible } from '@/shared/lib/schedule'
import { noteStaff } from './staves'

export type MixPart = StaffId | 'recording' | 'click'

export type Mix = Readonly<Partial<Record<MixPart | 'master', number>>>

export const FULL_MIX: Mix = {}

export const partGain = (mix: Mix, part: MixPart): number => (mix[part] ?? 1) * (mix.master ?? 1)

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
        ? partGain(mix(), noteStaff({ hand: sound.part, staff: sound.staff }))
        : 1
