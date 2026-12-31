import { useSameWhileEqual } from '@piano/ui'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { noteStaff, useStaffNames, useStaffTitle, type StaffName } from '@/entities/piece'
import {
  NOTE_VOICES,
  type Clef,
  type NoteVoice,
  type OtherVoice,
  type ExtraStaff,
} from '@piano/music'
import type { NoteHand } from '@piano/music/arrangement'
import {
  isSingleStaff,
  PIANO_STAVES,
  staffPlace,
  stavesInOrder,
  type StaffId,
} from '@piano/music/notation'
import type { TrackId } from '../staves'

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

interface PlayedNote {
  readonly hand: NoteHand
  readonly staff?: number
  readonly voice?: OtherVoice
}

export function pianoStavesHeard(
  notes: readonly PlayedNote[],
  printed: boolean,
): readonly ('treble' | 'bass')[] {
  const played = new Set(notes.map(noteStaff))
  return PIANO_STAVES.filter((id) => printed || played.has(id))
}

export function voicesByStaff(
  notes: readonly PlayedNote[],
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
  pianoAt = staves.length,
  recording,
  notes,
}: {
  staves: readonly {
    readonly name?: StaffName
    readonly clef: Clef
    readonly extra?: ExtraStaff
  }[]
  piano: boolean
  pianoAt?: number | undefined
  recording: boolean
  notes: readonly PlayedNote[]
}): readonly ScoreTrack[] {
  const { t } = useTranslation(['music', 'player'])
  const names = useStaffNames(staves)
  const title = useStaffTitle()
  const clefs = useSameWhileEqual(staves.map(({ clef }) => clef))
  const order = useSameWhileEqual(stavesInOrder(staves, pianoAt))
  const extras = useSameWhileEqual(staves.map(({ extra }) => extra !== undefined))
  const voices = useMemo(() => voicesByStaff(notes), [notes])
  const heard = useMemo(() => pianoStavesHeard(notes, piano), [notes, piano])
  return useMemo(() => {
    const trackOf = (staff: StaffId): ScoreTrack[] => {
      if (!isSingleStaff(staff))
        return heard.includes(staff)
          ? [
              {
                id: staff,
                label: t(`music:view.${staff === 'treble' ? 'upper' : 'lower'}`),
                clef: staff,
                drawn: piano,
                ...withVoices(voices, staff),
              },
            ]
          : []
      const place = staffPlace(staff)
      const clef = clefs[place]
      return [
        {
          id: staff,
          label: title(names[place], place),
          ...(clef ? { clef } : {}),
          drawn: piano || extras[place] !== true,
          ...withVoices(voices, staff),
        },
      ]
    }
    return [
      ...order.flatMap(trackOf),
      ...(recording
        ? [{ id: 'recording' as const, label: t('player:sound.recording'), drawn: false }]
        : []),
    ]
  }, [clefs, order, extras, names, title, t, piano, recording, voices, heard])
}
