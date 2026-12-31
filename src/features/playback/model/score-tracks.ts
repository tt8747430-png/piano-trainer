import { useSameWhileEqual } from '@piano/ui'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { noteStaff, useStaffNames, useStaffTitle, type StaffName } from '@/entities/piece'
import { NOTE_VOICES, type Clef, type NoteVoice, type OtherVoice } from '@piano/music'
import type { NoteHand } from '@piano/music/arrangement'
import { singleStaff, type StaffId } from '@piano/music/notation'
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

const PIANO_STAVES = [
  { id: 'treble', name: 'upper' },
  { id: 'bass', name: 'lower' },
] as const

export function pianoStavesHeard(
  notes: readonly PlayedNote[],
  printed: boolean,
): readonly ('treble' | 'bass')[] {
  const played = new Set(notes.map(noteStaff))
  return PIANO_STAVES.flatMap(({ id }) => (printed || played.has(id) ? [id] : []))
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
  staves: readonly { readonly name?: StaffName; readonly clef: Clef }[]
  piano: boolean
  pianoAt?: number | undefined
  recording: boolean
  notes: readonly PlayedNote[]
}): readonly ScoreTrack[] {
  const { t } = useTranslation(['music', 'player'])
  const names = useStaffNames(staves)
  const title = useStaffTitle()
  const clefs = useSameWhileEqual(staves.map(({ clef }) => clef))
  const voices = useMemo(() => voicesByStaff(notes), [notes])
  const heard = useMemo(() => pianoStavesHeard(notes, piano), [notes, piano])
  return useMemo(() => {
    const single = clefs.map((clef, place) => ({
      id: singleStaff(place),
      label: title(names[place], place),
      clef,
      drawn: true,
      ...withVoices(voices, singleStaff(place)),
    }))
    return [
      ...single.slice(0, pianoAt),
      ...PIANO_STAVES.filter(({ id }) => heard.includes(id)).map(({ id, name }) => ({
        id,
        label: t(`music:view.${name}`),
        clef: id,
        drawn: piano,
        ...withVoices(voices, id),
      })),
      ...single.slice(pianoAt),
      ...(recording
        ? [{ id: 'recording' as const, label: t('player:sound.recording'), drawn: false }]
        : []),
    ]
  }, [clefs, names, title, t, piano, pianoAt, recording, voices, heard])
}
