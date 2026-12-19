import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useStaffNames, useStaffTitle, type StaffName } from '@/entities/piece'
import { NOTE_VOICES, type Clef, type NoteVoice, type OtherVoice } from '@/shared/lib/music'
import type { NoteHand } from '@/shared/lib/arrangement'
import { singleStaff, type StaffId } from '@/shared/lib/notation'
import { useSameWhileEqual } from '@/shared/ui'
import { noteStaff, type TrackId } from '../staves'

const withVoices = (
  voices: Readonly<Partial<Record<StaffId, readonly NoteVoice[]>>>,
  staff: StaffId,
): { readonly voices?: readonly NoteVoice[] } => {
  const found = voices[staff]
  return found ? { voices: found } : {}
}

export interface ScoreTrack {
  readonly id: TrackId
  readonly label: string
  readonly clef?: Clef
  readonly drawn: boolean
  readonly voices?: readonly NoteVoice[]
}

export function voicesByStaff(
  notes: readonly {
    readonly hand: NoteHand
    readonly staff?: number
    readonly voice?: OtherVoice
  }[],
): Readonly<Partial<Record<StaffId, readonly NoteVoice[]>>> {
  const found = new Map<StaffId, Set<NoteVoice>>()
  for (const n of notes) {
    const staff = noteStaff(n)
    found.set(staff, (found.get(staff) ?? new Set()).add(n.voice ?? 1))
  }
  return Object.fromEntries(
    [...found].flatMap(([staff, voices]) =>
      voices.size > 1 ? [[staff, NOTE_VOICES.filter((voice) => voices.has(voice))]] : [],
    ),
  )
}

export function useScoreTracks({
  staves,
  piano,
  recording,
  voices = {},
}: {
  staves: readonly { readonly name?: StaffName; readonly clef: Clef }[]
  piano: boolean
  recording: boolean
  voices?: Readonly<Partial<Record<StaffId, readonly NoteVoice[]>>>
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
        ...withVoices(voices, singleStaff(place)),
      })),
      {
        id: 'treble',
        label: t('music:view.upper'),
        clef: 'treble',
        drawn: piano,
        ...withVoices(voices, 'treble'),
      },
      {
        id: 'bass',
        label: t('music:view.lower'),
        clef: 'bass',
        drawn: piano,
        ...withVoices(voices, 'bass'),
      },
      ...(recording
        ? [{ id: 'recording' as const, label: t('player:sound.recording'), drawn: false }]
        : []),
    ],
    [clefs, names, title, t, piano, recording, voices],
  )
}
