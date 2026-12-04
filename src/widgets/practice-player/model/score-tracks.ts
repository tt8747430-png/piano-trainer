import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useStaffNames, useStaffTitle, type StaffName } from '@/entities/piece'
import type { TrackId } from '@/features/practice'
import type { Clef } from '@/shared/lib/music'
import { singleStaff } from '@/shared/lib/notation'
import { useSameWhileEqual } from '@/shared/ui'

export interface ScoreTrack {
  readonly id: TrackId
  readonly label: string
  readonly clef?: Clef
  readonly drawn: boolean
}

export function useScoreTracks({
  staves,
  piano,
  recording,
}: {
  staves: readonly { readonly name?: StaffName; readonly clef: Clef }[]
  piano: boolean
  recording: boolean
}): readonly ScoreTrack[] {
  const { t } = useTranslation(['music', 'player'])
  const names = useStaffNames(staves)
  const title = useStaffTitle()
  const clefs = useSameWhileEqual(staves.map(({ clef }) => clef))
  return useMemo(
    () => [
      ...clefs.map((clef, place) => ({
        id: singleStaff(place),
        label: title(names[place], place),
        clef,
        drawn: true,
      })),
      { id: 'treble', label: t('music:view.upper'), clef: 'treble', drawn: piano },
      { id: 'bass', label: t('music:view.lower'), clef: 'bass', drawn: piano },
      ...(recording
        ? [{ id: 'recording' as const, label: t('player:sound.recording'), drawn: false }]
        : []),
    ],
    [clefs, names, title, t, piano, recording],
  )
}
