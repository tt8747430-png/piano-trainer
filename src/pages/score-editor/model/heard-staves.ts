import { noteStaff, trackOf, type PlayerStaves } from '@/features/practice'
import type { Sound } from '@/shared/lib/schedule'

export const heardSounds = (sounds: readonly Sound[], staves: PlayerStaves): Sound[] =>
  sounds.filter(
    (sound) =>
      sound.kind !== 'note' ||
      sound.part === undefined ||
      trackOf(
        staves,
        noteStaff(
          sound.staff === undefined
            ? { hand: sound.part }
            : { hand: sound.part, staff: sound.staff },
        ),
      ).play,
  )
